package webdev.sport_together.dto;

import java.time.LocalDateTime;

public class ActivityResponse {
    private Long id;
    private String sportType;
    private Integer duration;
    private Double distance;
    private Double calories;
    private String notes;
    private LocalDateTime activityDate;

    public ActivityResponse(Long id, String sportType, Integer duration, Double distance,
                            Double calories, String notes, LocalDateTime activityDate) {
        this.id = id;
        this.sportType = sportType;
        this.duration = duration;
        this.distance = distance;
        this.calories = calories;
        this.notes = notes;
        this.activityDate = activityDate;
    }

    public Long getId() {
        return id;
    }

    public String getSportType() {
        return sportType;
    }

    public Integer getDuration() {
        return duration;
    }

    public Double getDistance() {
        return distance;
    }

    public Double getCalories() {
        return calories;
    }

    public String getNotes() {
        return notes;
    }

    public LocalDateTime getActivityDate() {
        return activityDate;
    }
}