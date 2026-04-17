package webdev.sport_together.service;

import java.util.List;

import org.springframework.stereotype.Service;

import webdev.sport_together.dto.FriendFeedActivityResponse;
import webdev.sport_together.dto.FriendSearchResponse;
import webdev.sport_together.dto.FriendUserResponse;
import webdev.sport_together.dto.FriendshipResponse;
import webdev.sport_together.jpa.ActivityRepository;
import webdev.sport_together.jpa.FriendshipRepository;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.Friendship;
import webdev.sport_together.model.User;
import webdev.sport_together.shared.GenericResult;
import webdev.sport_together.shared.Result;

@Service
public class FriendshipService {

    private final FriendshipRepository friendshipRepository;
    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;

    public FriendshipService(
            FriendshipRepository friendshipRepository,
            UserRepository userRepository,
            ActivityRepository activityRepository
    ) {
        this.friendshipRepository = friendshipRepository;
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
    }

    public GenericResult<Long> sendFriendRequest(String senderEmail, Long receiverId) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        if (receiverId == null) {
            return GenericResult.failureGeneric("Receiver id is required");
        }

        User receiver = userRepository.findById(receiverId).orElse(null);

        if (receiver == null) {
            return GenericResult.failureGeneric("Receiver not found");
        }

        if (sender.getId().equals(receiver.getId())) {
            return GenericResult.failureGeneric("You cannot send a friend request to yourself");
        }

        var existing = friendshipRepository.findBetweenUsers(sender.getId(), receiver.getId())
                .orElse(null);

        if (existing != null) {
            if (Friendship.STATUS_ACCEPTED.equals(existing.getStatus())) {
                return GenericResult.failureGeneric("You are already friends with this user");
            }

            if (Friendship.STATUS_PENDING.equals(existing.getStatus())) {
                if (existing.getSender().getId().equals(sender.getId())) {
                    return GenericResult.failureGeneric("Friend request already sent");
                }

                return GenericResult.failureGeneric("This user has already sent you a friend request");
            }

            try {
                existing.setSender(sender);
                existing.setReceiver(receiver);
                existing.setStatus(Friendship.STATUS_PENDING);
                friendshipRepository.save(existing);
            } catch (Exception ex) {
                return GenericResult.failureGeneric(ex.getMessage());
            }

            return GenericResult.success(existing.getId());
        }

        Friendship friendship = new Friendship();

        try {
            friendship.setSender(sender);
            friendship.setReceiver(receiver);
            friendship.setStatus(Friendship.STATUS_PENDING);
            friendshipRepository.save(friendship);
        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }

        return GenericResult.success(friendship.getId());
    }

    public Result acceptFriendRequest(String receiverEmail, Long friendshipId) {
        User receiver = userRepository.findByEmail(receiverEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        var friendship = friendshipRepository.findById(friendshipId).orElse(null);

        if (friendship == null) {
            return Result.failure("Friend request not found");
        }

        if (!friendship.isPending()) {
            return Result.failure("Only pending requests can be accepted");
        }

        if (!friendship.getReceiver().getId().equals(receiver.getId())) {
            return Result.failure("Only the receiver can accept this request");
        }

        try {
            friendship.setStatus(Friendship.STATUS_ACCEPTED);
            friendshipRepository.save(friendship);
        } catch (Exception ex) {
            return Result.failure(ex.getMessage());
        }

        return Result.success();
    }

    public Result declineFriendRequest(String receiverEmail, Long friendshipId) {
        User receiver = userRepository.findByEmail(receiverEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        var friendship = friendshipRepository.findById(friendshipId).orElse(null);

        if (friendship == null) {
            return Result.failure("Friend request not found");
        }

        if (!friendship.isPending()) {
            return Result.failure("Only pending requests can be declined");
        }

        if (!friendship.getReceiver().getId().equals(receiver.getId())) {
            return Result.failure("Only the receiver can decline this request");
        }

        try {
            friendship.setStatus(Friendship.STATUS_DECLINED);
            friendshipRepository.save(friendship);
        } catch (Exception ex) {
            return Result.failure(ex.getMessage());
        }

        return Result.success();
    }

    public Result cancelFriendRequest(String senderEmail, Long friendshipId) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        var friendship = friendshipRepository.findById(friendshipId).orElse(null);

        if (friendship == null) {
            return Result.failure("Friend request not found");
        }

        if (!friendship.isPending()) {
            return Result.failure("Only pending requests can be canceled");
        }

        if (!friendship.getSender().getId().equals(sender.getId())) {
            return Result.failure("Only the sender can cancel this request");
        }

        try {
            friendship.setStatus(Friendship.STATUS_CANCELED);
            friendshipRepository.save(friendship);
        } catch (Exception ex) {
            return Result.failure(ex.getMessage());
        }

        return Result.success();
    }

    public List<FriendshipResponse> getPendingReceivedRequests(String receiverEmail) {
        User receiver = userRepository.findByEmail(receiverEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return friendshipRepository.findByReceiverAndStatusOrderByIdDesc(receiver, Friendship.STATUS_PENDING)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<FriendshipResponse> getPendingSentRequests(String senderEmail) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return friendshipRepository.findBySenderAndStatusOrderByIdDesc(sender, Friendship.STATUS_PENDING)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<FriendUserResponse> getMyFriends(String email) {
        User me = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return friendshipRepository.findByUserIdAndStatus(me.getId(), Friendship.STATUS_ACCEPTED)
                .stream()
                .map(friendship -> friendship.getSender().getId().equals(me.getId())
                        ? friendship.getReceiver()
                        : friendship.getSender())
                .map(user -> new FriendUserResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getFitnessLevel()
                ))
                .toList();
    }

    public List<FriendSearchResponse> searchUsers(String email, String query) {
        User me = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        if (query == null || query.trim().length() < 2) {
            return List.of();
        }

        String normalized = query.trim();

        return userRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(normalized, normalized)
                .stream()
                .filter(user -> !user.getId().equals(me.getId()))
                .map(user -> {
                    var friendship = friendshipRepository.findBetweenUsers(me.getId(), user.getId()).orElse(null);

                    String friendshipStatus = "none";
                    if (friendship != null) {
                        friendshipStatus = friendship.getStatus();
                    }

                    return new FriendSearchResponse(
                            user.getId(),
                            user.getName(),
                            user.getEmail(),
                            user.getFitnessLevel(),
                            friendshipStatus
                    );
                })
                .toList();
    }

    public List<FriendFeedActivityResponse> getFriendsFeed(String email) {
        User me = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        List<User> friends = friendshipRepository.findByUserIdAndStatus(me.getId(), Friendship.STATUS_ACCEPTED)
                .stream()
                .map(friendship -> friendship.getSender().getId().equals(me.getId())
                        ? friendship.getReceiver()
                        : friendship.getSender())
                .toList();

        if (friends.isEmpty()) {
            return List.of();
        }

        return activityRepository.findByUserInOrderByActivityDateDesc(friends)
                .stream()
                .limit(30)
                .map(activity -> new FriendFeedActivityResponse(
                        activity.getId(),
                        activity.getUser().getId(),
                        activity.getUser().getName(),
                        activity.getSportType(),
                        activity.getDuration(),
                        activity.getDistance(),
                        activity.getCalories(),
                        activity.getActivityDate()
                ))
                .toList();
    }

    private FriendshipResponse toResponse(Friendship friendship) {
        return new FriendshipResponse(
                friendship.getId(),
                friendship.getSender().getId(),
                friendship.getSender().getName(),
                friendship.getReceiver().getId(),
                friendship.getReceiver().getName(),
                friendship.getStatus()
        );
    }
}