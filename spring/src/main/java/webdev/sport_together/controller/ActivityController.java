package webdev.sport_together.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import webdev.sport_together.dto.ActivityResponse;
import webdev.sport_together.dto.ActivityStatsResponse;
import webdev.sport_together.dto.CommentResponse;
import webdev.sport_together.dto.CreateActivityRequest;
import webdev.sport_together.dto.CreateCommentRequest;
import webdev.sport_together.dto.CreateReactionRequest;
import webdev.sport_together.dto.ReactionResponse;
import webdev.sport_together.service.ActivityInteractionService;
import webdev.sport_together.service.ActivityService;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService activityService;
    private final ActivityInteractionService activityInteractionService;

    public ActivityController(ActivityService activityService,
            ActivityInteractionService activityInteractionService) {
        this.activityService = activityService;
        this.activityInteractionService = activityInteractionService;
    }

    @GetMapping
    public ResponseEntity<List<ActivityResponse>> getMyActivities(Authentication authentication) {
        var email = authentication.getName();
        return ResponseEntity.ok(activityService.getMyActivities(email));
    }

    @GetMapping("/stats")
    public ResponseEntity<ActivityStatsResponse> getMyStats(Authentication authentication) {
        var email = authentication.getName();
        return ResponseEntity.ok(activityService.getMyStats(email));
    }

    @PostMapping
    public ResponseEntity<CommandEndpointResult> createActivity(
            @RequestBody CreateActivityRequest request,
            Authentication authentication) {
        var email = authentication.getName();
        var result = activityService.createActivity(email, request);

        if (result.isSuccess()) {
            var location = URI.create("/api/activities/" + result.getValue());
            return ResponseEntity
                    .created(location)
                    .body(new CommandEndpointResult(true, ""));
        }

        return ResponseEntity
                .badRequest()
                .body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @DeleteMapping("/{activityId}")
    public ResponseEntity<CommandEndpointResult> deleteActivity(
            Authentication authentication,
            @PathVariable Long activityId) {
        var email = authentication.getName();
        var result = activityService.deleteActivity(email, activityId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    //// Activity Interaction logic \\\\

    @PostMapping("/{activityId}/comments")
    public ResponseEntity<CommandEndpointResult> addComment(
            @PathVariable Long activityId,
            @RequestBody CreateCommentRequest request,
            Authentication authentication) {
        var email = authentication.getName();
        var result = activityInteractionService.addComment(email, activityId, request);

        if (result.isSuccess()) {
            var location = URI.create("/api/activities/" + activityId + "/comments/" + result.getValue());
            return ResponseEntity
                    .created(location)
                    .body(new CommandEndpointResult(true, ""));
        }

        return ResponseEntity
                .badRequest()
                .body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<CommandEndpointResult> deleteComment(
            @PathVariable Long commentId,
            Authentication authentication) {
        var email = authentication.getName();
        var result = activityInteractionService.deleteComment(email, commentId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @GetMapping("/{activityId}/comments")
    public ResponseEntity<GetEndpointResult<List<CommentResponse>>> getActivityComments(
            @PathVariable Long activityId,
            Authentication authentication) {
        var email = authentication.getName();
        var commentsResult = activityInteractionService.getActivityComments(email, activityId);

        return commentsResult.isFailure()
                ? ResponseEntity.badRequest()
                        .body(new GetEndpointResult<>(false, null, commentsResult.getErrorMessage()))
                : ResponseEntity.ok(new GetEndpointResult<>(true, commentsResult.getValue(), ""));
    }

    @PostMapping("/{activityId}/reactions")
    public ResponseEntity<CommandEndpointResult> addReaction(
            @PathVariable Long activityId,
            @RequestBody CreateReactionRequest request,
            Authentication authentication) {
        var email = authentication.getName();
        var result = activityInteractionService.addReaction(email, activityId, request);

        if (result.isSuccess()) {
            var location = URI.create("/api/activities/" + activityId + "/reactions/" + result.getValue());
            return ResponseEntity
                    .created(location)
                    .body(new CommandEndpointResult(true, ""));
        }

        return ResponseEntity
                .badRequest()
                .body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @DeleteMapping("/reactions/{reactionId}")
    public ResponseEntity<CommandEndpointResult> removeReaction(
            @PathVariable Long reactionId,
            Authentication authentication) {
        var email = authentication.getName();
        var result = activityInteractionService.removeReaction(email, reactionId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @GetMapping("/{activityId}/reactions")
    public ResponseEntity<GetEndpointResult<List<ReactionResponse>>> getActivityReactions(
            @PathVariable Long activityId,
            Authentication authentication) {
        var email = authentication.getName();
        var reactionsResult = activityInteractionService.getActivityReactions(email, activityId);

        return reactionsResult.isFailure()
                ? ResponseEntity.badRequest()
                        .body(new GetEndpointResult<>(false, null, reactionsResult.getErrorMessage()))
                : ResponseEntity.ok(new GetEndpointResult<>(true, reactionsResult.getValue(), ""));
    }
}