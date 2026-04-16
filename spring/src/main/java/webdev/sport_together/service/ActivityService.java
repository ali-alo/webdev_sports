package webdev.sport_together.service;

import org.springframework.stereotype.Service;

import webdev.sport_together.dto.ActivityStatsResponse;
import webdev.sport_together.dto.ActivityResponse;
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
                                                activity.getActivityDate()))
                                .toList();
        }

        public ActivityStatsResponse getMyStats(String email) {

                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

                List<Activity> activities = activityRepository
                                .findByUserOrderByActivityDateDesc(user);

                int totalSessions = activities.size();

                double totalDistance = activities.stream()
                                .mapToDouble(a -> a.getDistance() != null ? a.getDistance() : 0)
                                .sum();

                double totalCalories = activities.stream()
                                .mapToDouble(a -> a.getCalories() != null ? a.getCalories() : 0)
                                .sum();

                int totalDuration = activities.stream()
                                .mapToInt(a -> a.getDuration() != null ? a.getDuration() : 0)
                                .sum();

                int streak = calculateStreak(activities);

                return new ActivityStatsResponse(
                                totalSessions,
                                totalDistance,
                                totalCalories,
                                totalDuration,
                                streak);
        }

        public GenericResult<Long> createActivity(String email, CreateActivityRequest request) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

                Activity activity = new Activity();
                try {
                        activity.setUser(user);
                        activity.setSportType(request.getSportType());
                        activity.setDuration(request.getDuration());
                        activity.setDistance(request.getDistance());
                        activity.setNotes(request.getNotes());
                        activity.setActivityDate(Optional.ofNullable(request.getDate())
                                        .orElseGet(LocalDateTime::now));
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

                var activity = activityRepository.findById(activityId)
                                .orElse(null);

                if (activity == null) {
                        return GenericResult.failure("Activity not found");
                }

                if (!activity.getUser().getId().equals(user.getId())) {
                        return GenericResult.failure("You are not allowed to delete this activity");
                }

                activityRepository.delete(activity);
                return GenericResult.success();
        }

        public int calculateStreak(List<Activity> activities) {
                if (activities.isEmpty())
                        return 0;

                Set<LocalDate> dates = activities.stream()
                                .map(a -> a.getActivityDate().toLocalDate())
                                .collect(Collectors.toSet());

                int streak = 0;
                LocalDate today = LocalDate.now();

                while (dates.contains(today.minusDays(streak))) {
                        streak++;
                }

                return streak;
        }
}