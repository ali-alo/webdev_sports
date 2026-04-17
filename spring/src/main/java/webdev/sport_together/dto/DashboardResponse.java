package webdev.sport_together.dto;

import java.util.List;

public class DashboardResponse {

    private UserProfileResponse profile;
    private ActivityStatsResponse stats;
    private List<ActivityResponse> activities;
    private List<BadgeResponse> badges;

    public DashboardResponse(
            UserProfileResponse profile,
            ActivityStatsResponse stats,
            List<ActivityResponse> activities,
            List<BadgeResponse> badges
    ) {
        this.profile = profile;
        this.stats = stats;
        this.activities = activities;
        this.badges = badges;
    }

    public UserProfileResponse getProfile() {
        return profile;
    }

    public ActivityStatsResponse getStats() {
        return stats;
    }

    public List<ActivityResponse> getActivities() {
        return activities;
    }

    public List<BadgeResponse> getBadges() {
        return badges;
    }
}