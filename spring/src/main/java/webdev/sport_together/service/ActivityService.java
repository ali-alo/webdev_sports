package webdev.sport_together.service;

import org.springframework.stereotype.Service;
import webdev.sport_together.dto.ActivityResponse;
import webdev.sport_together.dto.CreateActivityRequest;
import webdev.sport_together.jpa.ActivityRepository;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.Activity;
import webdev.sport_together.model.User;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final UserRepository userRepository;

    public ActivityService(ActivityRepository activityRepository, UserRepository userRepository) {
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
    }

    public List<ActivityResponse> getMyActivities(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return activityRepository.findByUserOrderByActivityDateDesc(user)
                .stream()
                .map(activity -> new ActivityResponse(
                        activity.getId(),
                        activity.getSportType(),
                        activity.getDuration(),
                        activity.getDistance(),
                        activity.getCalories(),
                        activity.getNotes(),
                        activity.getActivityDate()
                ))
                .toList();
    }

    public ActivityResponse createActivity(String email, CreateActivityRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Activity activity = new Activity();
        activity.setUser(user);
        activity.setSportType(request.getSportType());
        activity.setDuration(request.getDuration());
        activity.setDistance(request.getDistance());
        activity.setNotes(request.getNotes());
        activity.setActivityDate(LocalDateTime.now());
        activity.setCalories(computeCalories(request.getSportType(), request.getDuration()));

        Activity saved = activityRepository.save(activity);

        return new ActivityResponse(
                saved.getId(),
                saved.getSportType(),
                saved.getDuration(),
                saved.getDistance(),
                saved.getCalories(),
                saved.getNotes(),
                saved.getActivityDate()
        );
    }

    private double computeCalories(String sportType, Integer duration) {
        if (duration == null) return 0;

        if (sportType == null) return duration * 5.0;

        return switch (sportType.toLowerCase()) {
            case "running" -> duration * 10.0;
            case "cycling" -> duration * 8.0;
            case "walking" -> duration * 4.0;
            case "swimming" -> duration * 9.0;
            default -> duration * 5.0;
        };
    }
}