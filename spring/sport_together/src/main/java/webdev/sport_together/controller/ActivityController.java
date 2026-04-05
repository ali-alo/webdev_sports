package webdev.sport_together.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import webdev.sport_together.dto.ActivityResponse;
import webdev.sport_together.dto.CreateActivityRequest;
import webdev.sport_together.service.ActivityService;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @GetMapping("/me")
    public ResponseEntity<List<ActivityResponse>> getMyActivities(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(activityService.getMyActivities(email));
    }

    @PostMapping
    public ResponseEntity<ActivityResponse> createActivity(
            @RequestBody CreateActivityRequest request,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(activityService.createActivity(email, request));
    }
}