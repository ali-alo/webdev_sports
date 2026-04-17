package webdev.sport_together.dto;

public class ActivityStatsResponse {

    private long totalSessions;
    private double totalDistance;
    private double totalCalories;
    private int totalDuration;
    private int streak;

    public ActivityStatsResponse(
            long totalSessions,
            double totalDistance,
            double totalCalories,
            int totalDuration,
            int streak
    ) {
        this.totalSessions = totalSessions;
        this.totalDistance = totalDistance;
        this.totalCalories = totalCalories;
        this.totalDuration = totalDuration;
        this.streak = streak;
    }

    public long getTotalSessions() {
        return totalSessions;
    }

    public double getTotalDistance() {
        return totalDistance;
    }

    public double getTotalCalories() {
        return totalCalories;
    }

    public int getTotalDuration() {
        return totalDuration;
    }

    public int getStreak() {
        return streak;
    }
}