package webdev.sport_together.service;

import org.springframework.stereotype.Service;
import webdev.sport_together.dto.BadgeResponse;
import webdev.sport_together.jpa.ActivityRepository;
import webdev.sport_together.jpa.BadgeRepository;
import webdev.sport_together.jpa.UserBadgeRepository;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.Activity;
import webdev.sport_together.model.Badge;
import webdev.sport_together.model.User;
import webdev.sport_together.model.UserBadge;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class BadgeService {

    private final BadgeRepository badgeRepository;
    private final UserBadgeRepository userBadgeRepository;
    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;

    public BadgeService(
            BadgeRepository badgeRepository,
            UserBadgeRepository userBadgeRepository,
            UserRepository userRepository,
            ActivityRepository activityRepository
    ) {
        this.badgeRepository = badgeRepository;
        this.userBadgeRepository = userBadgeRepository;
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
    }

    public void seedBadges() {
        createBadgeIfMissing("FIRST_ACTIVITY", "First Activity", "Logged your first workout");
        createBadgeIfMissing("SEVEN_DAY_STREAK", "7-Day Streak", "Stayed active for 7 consecutive days");
        createBadgeIfMissing("DISTANCE_100", "100 km Club", "Reached 100 km total distance");
        createBadgeIfMissing("FIFTY_SESSIONS", "50 Sessions", "Completed 50 workout sessions");
    }

    private void createBadgeIfMissing(String code, String name, String description) {
        if (badgeRepository.findByCode(code).isPresent()) {
            return;
        }

        try {
            Badge badge = new Badge();
            badge.setCode(code);
            badge.setName(name);
            badge.setDescription(description);
            badgeRepository.save(badge);
        } catch (Exception ignored) {
        }
    }

    public List<BadgeResponse> checkAndUnlock(String email) {
        seedBadges();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        List<Activity> activities = activityRepository.findByUserOrderByActivityDateDesc(user);

        long totalSessions = activities.size();

        double totalDistance = activities.stream()
                .map(Activity::getDistance)
                .filter(d -> d != null)
                .mapToDouble(Double::doubleValue)
                .sum();

        int streak = calculateStreak(activities);

        if (totalSessions >= 1) {
            unlock(user, "FIRST_ACTIVITY");
        }

        if (streak >= 7) {
            unlock(user, "SEVEN_DAY_STREAK");
        }

        if (totalDistance >= 100) {
            unlock(user, "DISTANCE_100");
        }

        if (totalSessions >= 50) {
            unlock(user, "FIFTY_SESSIONS");
        }

        return listUserBadges(email);
    }

    public List<BadgeResponse> listUserBadges(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return userBadgeRepository.findByUserOrderByUnlockedAtDesc(user)
                .stream()
                .map(ub -> new BadgeResponse(
                        ub.getBadge().getId(),
                        ub.getBadge().getCode(),
                        ub.getBadge().getName(),
                        ub.getBadge().getDescription(),
                        ub.getUnlockedAt()
                ))
                .toList();
    }

    private void unlock(User user, String badgeCode) {
        Badge badge = badgeRepository.findByCode(badgeCode)
                .orElseThrow(() -> new RuntimeException("Badge not found: " + badgeCode));

        if (userBadgeRepository.findByUserAndBadge(user, badge).isPresent()) {
            return;
        }

        try {
            UserBadge userBadge = new UserBadge();
            userBadge.setUser(user);
            userBadge.setBadge(badge);
            userBadge.setUnlockedAt(LocalDateTime.now());
            userBadgeRepository.save(userBadge);
        } catch (Exception ignored) {
        }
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