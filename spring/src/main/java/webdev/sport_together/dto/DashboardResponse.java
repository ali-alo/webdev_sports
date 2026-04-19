package webdev.sport_together.dto;

import java.util.List;

public class DashboardResponse {

    private UserProfileResponse profile;
    private ActivityStatsResponse stats;
    private List<ActivityResponse> activities;
    private List<BadgeResponse> badges;
    private List<ChallengeResponse> challenges;

    public DashboardResponse(
            UserProfileResponse profile,
            ActivityStatsResponse stats,
            List<ActivityResponse> activities,
            List<BadgeResponse> badges,
            List<ChallengeResponse> challenges
    ) {
        this.profile = profile;
        this.stats = stats;
        this.activities = activities;
        this.badges = badges;
        this.challenges = challenges;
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

    public List<ChallengeResponse> getChallenges() {
        return challenges;
    }
}