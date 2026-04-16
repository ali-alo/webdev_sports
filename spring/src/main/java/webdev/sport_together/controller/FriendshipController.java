package webdev.sport_together.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import webdev.sport_together.dto.FriendshipResponse;
import webdev.sport_together.dto.SendFriendRequestRequest;
import webdev.sport_together.model.User;
import webdev.sport_together.service.FriendshipService;

@RestController
@RequestMapping("/api/friendships")
public class FriendshipController {

    private final FriendshipService friendshipService;

    public FriendshipController(FriendshipService friendshipService) {
        this.friendshipService = friendshipService;
    }

    @PostMapping("/request")
    public ResponseEntity<CommandEndpointResult> sendFriendRequest(
            @RequestBody SendFriendRequestRequest request,
            Authentication authentication) {
        var email = authentication.getName();
        var result = friendshipService.sendFriendRequest(email, request.getReceiverId());

        if (result.isSuccess()) {
            var location = URI.create("/api/friendships/" + result.getValue());
            return ResponseEntity
                    .created(location)
                    .body(new CommandEndpointResult(true, ""));
        }

        return ResponseEntity
                .badRequest()
                .body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @PostMapping("/{friendshipId}/accept")
    public ResponseEntity<CommandEndpointResult> acceptFriendRequest(
            @PathVariable Long friendshipId,
            Authentication authentication) {
        var email = authentication.getName();
        var result = friendshipService.acceptFriendRequest(email, friendshipId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @PostMapping("/{friendshipId}/decline")
    public ResponseEntity<CommandEndpointResult> declineFriendRequest(
            @PathVariable Long friendshipId,
            Authentication authentication) {
        var email = authentication.getName();
        var result = friendshipService.declineFriendRequest(email, friendshipId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @PostMapping("/{friendshipId}/cancel")
    public ResponseEntity<CommandEndpointResult> cancelFriendRequest(
            @PathVariable Long friendshipId,
            Authentication authentication) {
        var email = authentication.getName();
        var result = friendshipService.cancelFriendRequest(email, friendshipId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @GetMapping("/requests/received")
    public ResponseEntity<GetEndpointResult<List<FriendshipResponse>>> getPendingReceivedRequests(
            Authentication authentication) {
        var email = authentication.getName();
        var requests = friendshipService.getPendingReceivedRequests(email);

        return ResponseEntity.ok(new GetEndpointResult<>(true, requests, ""));
    }

    @GetMapping("/requests/sent")
    public ResponseEntity<GetEndpointResult<List<FriendshipResponse>>> getPendingSentRequests(
            Authentication authentication) {
        var email = authentication.getName();
        var requests = friendshipService.getPendingSentRequests(email);

        return ResponseEntity.ok(new GetEndpointResult<>(true, requests, ""));
    }

    @GetMapping
    public ResponseEntity<GetEndpointResult<List<User>>> getMyFriends(Authentication authentication) {
        var email = authentication.getName();
        var friends = friendshipService.getMyFriends(email);

        return ResponseEntity.ok(new GetEndpointResult<>(true, friends, ""));
    }
}
