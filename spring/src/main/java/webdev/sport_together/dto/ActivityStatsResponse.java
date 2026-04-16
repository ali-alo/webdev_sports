package webdev.sport_together.dto;

public class ActivityStatsResponse {
    private long totalSessions;
    private double totalDistance;
    private double totalCalories;
    private int totalDuration;

    public ActivityStatsResponse(
            long totalSessions,
            double totalDistance,
            double totalCalories,
            int totalDuration
    ) {
        this.totalSessions = totalSessions;
        this.totalDistance = totalDistance;
        this.totalCalories = totalCalories;
        this.totalDuration = totalDuration;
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
}