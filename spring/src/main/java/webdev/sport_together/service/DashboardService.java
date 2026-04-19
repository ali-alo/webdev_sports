package webdev.sport_together.service;

import org.springframework.stereotype.Service;
import webdev.sport_together.dto.ActivityStatsResponse;
import webdev.sport_together.dto.BadgeResponse;
import webdev.sport_together.dto.ChallengeResponse;
import webdev.sport_together.dto.DashboardResponse;
import webdev.sport_together.model.User;

import java.util.ArrayList;
import java.util.List;

@Service
public class DashboardService {

    private final UserService userService;
    private final ActivityService activityService;
    private final ChallengeService challengeService;

    public DashboardService(
            UserService userService,
            ActivityService activityService,
            ChallengeService challengeService
    ) {
        this.userService = userService;
        this.activityService = activityService;
        this.challengeService = challengeService;
    }

    public DashboardResponse getDashboard(String email) {
        User user = userService.findByEmail(email);

        var profile = userService.toProfileResponse(user);
        var stats = activityService.getMyStats(user);
        var activities = activityService.getMyActivities(user);
        var badges = computeBadges(stats);

        // only joined challenges, latest 3
        var challenges = challengeService.getMyChallenges(email)
                .stream()
                .limit(3)
                .toList();

        return new DashboardResponse(profile, stats, activities, badges, challenges);
    }

    private List<BadgeResponse> computeBadges(ActivityStatsResponse stats) {
        List<BadgeResponse> badges = new ArrayList<>();

        if (stats.getTotalSessions() >= 1) {
            badges.add(new BadgeResponse(
                    "First Workout",
                    "Completed your first activity"
            ));
        }

        if (stats.getTotalSessions() >= 10) {
            badges.add(new BadgeResponse(
                    "10 Sessions",
                    "Completed 10 workouts"
            ));
        }

        if (stats.getTotalDistance() >= 50) {
            badges.add(new BadgeResponse(
                    "50km Club",
                    "Reached 50 km total"
            ));
        }

        if (stats.getStreak() >= 7) {
            badges.add(new BadgeResponse(
                    "7-Day Streak",
                    "Stayed active for 7 consecutive days"
            ));
        }

        if (stats.getTotalCalories() >= 5000) {
            badges.add(new BadgeResponse(
                    "Burn Master",
                    "Burned 5000 kcal in total"
            ));
        }

        return badges;
    }
}