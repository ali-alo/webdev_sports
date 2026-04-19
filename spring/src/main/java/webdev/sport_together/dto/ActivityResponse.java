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
    private Double minTemperature;
    private Double maxTemperature;
    private String weatherCondition;

    public ActivityResponse(Long id, String sportType, Integer duration, Double distance,
                            Double calories, String notes, LocalDateTime activityDate,
                            Double minTemperature, Double maxTemperature, String weatherCondition) {
        this.id = id;
        this.sportType = sportType;
        this.duration = duration;
        this.distance = distance;
        this.calories = calories;
        this.notes = notes;
        this.activityDate = activityDate;
        this.minTemperature = minTemperature;
        this.maxTemperature = maxTemperature;
        this.weatherCondition = weatherCondition;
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

    public Double getMinTemperature() {
        return minTemperature;
    }

    public Double getMaxTemperature() {
        return maxTemperature;
    }

    public String getWeatherCondition() {
        return weatherCondition;
    }
}