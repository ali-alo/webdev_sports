package webdev.sport_together.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import webdev.sport_together.dto.ActivityResponse;
import webdev.sport_together.dto.ActivityStatsResponse;
import webdev.sport_together.dto.CreateActivityRequest;
import webdev.sport_together.service.ActivityService;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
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
            Authentication authentication
    ) {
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
            @PathVariable Long activityId
    ) {
        var email = authentication.getName();
        var result = activityService.deleteActivity(email, activityId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }
}