package webdev.sport_together.service;

import org.springframework.stereotype.Service;
import webdev.sport_together.dto.ActivityResponse;
import webdev.sport_together.dto.ActivityStatsResponse;
import webdev.sport_together.dto.CreateActivityRequest;
import webdev.sport_together.jpa.ActivityRepository;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.Activity;
import webdev.sport_together.model.User;
import webdev.sport_together.shared.GenericResult;
import webdev.sport_together.shared.Result;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final UserRepository userRepository;
    private final WeatherService weatherService;

    public ActivityService(ActivityRepository activityRepository,
            UserRepository userRepository,
            WeatherService weatherService) {
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
        this.weatherService = weatherService;
    }

    public List<ActivityResponse> getMyActivities(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
        return getMyActivities(user);
    }

    public List<ActivityResponse> getMyActivities(User user) {
        return activityRepository.findByUserOrderByActivityDateDesc(user)
                .stream()
                .map(activity -> new ActivityResponse(
                        activity.getId(),
                        activity.getSportType(),
                        activity.getDuration(),
                        activity.getDistance(),
                        activity.getCalories(),
                        activity.getNotes(),
                    activity.getActivityDate(),
                    activity.getMinTemperature(),
                    activity.getMaxTemperature(),
                    activity.getWeatherCondition()
                ))
                .toList();
    }

    public ActivityStatsResponse getMyStats(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
        return getMyStats(user);
    }

    public ActivityStatsResponse getMyStats(User user) {
        List<Activity> activities = activityRepository.findByUser(user);

        long totalSessions = activities.size();

        double totalDistance = activities.stream()
                .map(Activity::getDistance)
                .filter(d -> d != null)
                .mapToDouble(Double::doubleValue)
                .sum();

        double totalCalories = activities.stream()
                .map(Activity::getCalories)
                .filter(c -> c != null)
                .mapToDouble(Double::doubleValue)
                .sum();

        int totalDuration = activities.stream()
                .map(Activity::getDuration)
                .filter(d -> d != null)
                .mapToInt(Integer::intValue)
                .sum();

        int streak = calculateStreak(activities);

        return new ActivityStatsResponse(
                totalSessions,
                totalDistance,
                totalCalories,
                totalDuration,
                streak
        );
    }

    public GenericResult<Long> createActivity(String email, CreateActivityRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Activity activity = new Activity();
        try {
            activity.setUser(user);
            activity.setSportType(request.getSportType());
            activity.setDuration(request.getDuration());

            if (request.getDistance() != null) {
                activity.setDistance(request.getDistance());
            }

            activity.setNotes(request.getNotes());
            activity.setActivityDate(Optional.ofNullable(request.getDate())
                    .orElseGet(LocalDateTime::now));

            var weatherResult = weatherService.getWeatherForToulouse(activity.getActivityDate().toLocalDate());
            if (weatherResult.isFailure()) {
                return GenericResult.failureGeneric(weatherResult.getErrorMessage());
            }

            activity.setMinTemperature(weatherResult.getValue().getMinTemperature());
            activity.setMaxTemperature(weatherResult.getValue().getMaxTemperature());
            activity.setWeatherCondition(weatherResult.getValue().getCondition());

            activity.setCalories();
            activityRepository.save(activity);
        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }

        return GenericResult.success(activity.getId());
    }

    public Result deleteActivity(String email, Long activityId) {
        var user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        var activity = activityRepository.findById(activityId).orElse(null);

        if (activity == null) {
            return GenericResult.failure("Activity not found");
        }

        if (!activity.getUser().getId().equals(user.getId())) {
            return GenericResult.failure("You are not allowed to delete this activity");
        }

        activityRepository.delete(activity);
        return GenericResult.success();
    }

    private int calculateStreak(List<Activity> activities) {
        if (activities.isEmpty()) {
            return 0;
        }

        Set<LocalDate> activeDates = activities.stream()
                .map(a -> a.getActivityDate().toLocalDate())
                .collect(Collectors.toSet());

        int streak = 0;
        LocalDate cursor = LocalDate.now();

        while (activeDates.contains(cursor)) {
            streak++;
            cursor = cursor.minusDays(1);
        }

        return streak;
    }
}