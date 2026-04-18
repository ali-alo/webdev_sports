package webdev.sport_together.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import webdev.sport_together.dto.CommentResponse;
import webdev.sport_together.dto.CreateCommentRequest;
import webdev.sport_together.dto.CreateReactionRequest;
import webdev.sport_together.dto.ReactionResponse;
import webdev.sport_together.jpa.ActivityRepository;
import webdev.sport_together.jpa.CommentRepository;
import webdev.sport_together.jpa.FriendshipRepository;
import webdev.sport_together.jpa.ReactionRepository;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.Activity;
import webdev.sport_together.model.Comment;
import webdev.sport_together.model.Friendship;
import webdev.sport_together.model.Reaction;
import webdev.sport_together.model.User;
import webdev.sport_together.shared.GenericResult;
import webdev.sport_together.shared.Result;

@Service
public class ActivityInteractionService {

    private final ActivityRepository activityRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final ReactionRepository reactionRepository;
    private final FriendshipRepository friendshipRepository;

    public ActivityInteractionService(ActivityRepository activityRepository,
            UserRepository userRepository,
            CommentRepository commentRepository,
            ReactionRepository reactionRepository,
            FriendshipRepository friendshipRepository) {
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
        this.commentRepository = commentRepository;
        this.reactionRepository = reactionRepository;
        this.friendshipRepository = friendshipRepository;
    }

    private Result checkAccessToActivity(User user, Activity activity) {
        if (activity.getUser().getId().equals(user.getId())) {
            return Result.success();
        }

        var friendship = friendshipRepository.findBetweenUsers(user.getId(), activity.getUser().getId())
                .orElse(null);

        if (friendship == null || !Friendship.STATUS_ACCEPTED.equals(friendship.getStatus())) {
            return Result.failure("You don't have access to comment or react on this activity");
        }

        return Result.success();
    }

    public GenericResult<Long> addComment(String userEmail, Long activityId, CreateCommentRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Activity activity = activityRepository.findById(activityId)
                .orElse(null);

        if (activity == null) {
            return GenericResult.failureGeneric("Activity not found");
        }

        Result accessResult = checkAccessToActivity(user, activity);
        if (accessResult.isFailure()) {
            return GenericResult.failureGeneric(accessResult.getErrorMessage());
        }

        Comment comment = new Comment();

        try {
            comment.setUser(user);
            comment.setActivity(activity);
            comment.setText(request.getText());
            comment.setCreatedAt(LocalDateTime.now());
            commentRepository.save(comment);
        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }

        return GenericResult.success(comment.getId());
    }

    public Result deleteComment(String userEmail, Long commentId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Comment comment = commentRepository.findById(commentId)
                .orElse(null);

        if (comment == null) {
            return Result.failure("Comment not found");
        }

        if (!comment.getUser().getId().equals(user.getId())) {
            return Result.failure("Only the comment author can delete it");
        }

        commentRepository.delete(comment);
        return Result.success();
    }

    public GenericResult<List<CommentResponse>> getActivityComments(String userEmail, Long activityId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Activity activity = activityRepository.findById(activityId)
                .orElse(null);

        if (activity == null) {
            return GenericResult.failureGeneric("Activity does not exist");
        }

        Result accessResult = checkAccessToActivity(user, activity);
        if (accessResult.isFailure()) {
            return GenericResult.failureGeneric("You can only view friend's activity comments");
        }

        return GenericResult.success(commentRepository.findByActivityOrderByCreatedAtDesc(activity)
                .stream()
                .map(comment -> new CommentResponse(
                        comment.getId(),
                        comment.getUser().getId(),
                        comment.getUser().getName(),
                        comment.getActivity().getId(),
                        comment.getText(),
                        comment.getCreatedAt()))
                .toList());
    }

    public GenericResult<Long> addReaction(String userEmail, Long activityId, CreateReactionRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Activity activity = activityRepository.findById(activityId)
                .orElse(null);

        if (activity == null) {
            return GenericResult.failureGeneric("Activity not found");
        }

        Result accessResult = checkAccessToActivity(user, activity);
        if (accessResult.isFailure()) {
            return GenericResult.failureGeneric(accessResult.getErrorMessage());
        }

        try {
            var existingReaction = reactionRepository.findByUserAndActivityAndReactionType(
                    user, activity, request.getReactionType().trim().toLowerCase())
                    .orElse(null);

            if (existingReaction != null) {
                return GenericResult.failureGeneric("You already reacted with this reaction type on this activity");
            }

            Reaction reaction = new Reaction();
            reaction.setUser(user);
            reaction.setActivity(activity);
            reaction.setReactionType(request.getReactionType());
            reaction.setCreatedAt(LocalDateTime.now());
            reactionRepository.save(reaction);

            return GenericResult.success(reaction.getId());
        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }
    }

    public Result removeReaction(String userEmail, Long reactionId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Reaction reaction = reactionRepository.findById(reactionId)
                .orElse(null);

        if (reaction == null) {
            return Result.failure("Reaction not found");
        }

        if (!reaction.getUser().getId().equals(user.getId())) {
            return Result.failure("Only the reaction author can remove it");
        }

        reactionRepository.delete(reaction);
        return Result.success();
    }

    public GenericResult<List<ReactionResponse>> getActivityReactions(String userEmail, Long activityId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Activity activity = activityRepository.findById(activityId)
                .orElse(null);

        if (activity == null) {
            return GenericResult.failureGeneric("Activity not found");
        }

        Result accessResult = checkAccessToActivity(user, activity);
        if (accessResult.isFailure()) {
            return GenericResult.failureGeneric("You can only view friend's activity reactions");

        }

        return GenericResult.success(reactionRepository.findByActivityOrderByCreatedAtDesc(activity)
                .stream()
                .map(reaction -> new ReactionResponse(
                        reaction.getId(),
                        reaction.getUser().getId(),
                        reaction.getUser().getName(),
                        reaction.getActivity().getId(),
                        reaction.getReactionType(),
                        reaction.getCreatedAt()))
                .toList());
    }
}
