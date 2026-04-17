package webdev.sport_together.dto;

import java.time.LocalDateTime;

public class FriendFeedActivityResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String sportType;
    private Integer duration;
    private Double distance;
    private Double calories;
    private LocalDateTime activityDate;

    public FriendFeedActivityResponse(
            Long id,
            Long userId,
            String userName,
            String sportType,
            Integer duration,
            Double distance,
            Double calories,
            LocalDateTime activityDate
    ) {
        this.id = id;
        this.userId = userId;
        this.userName = userName;
        this.sportType = sportType;
        this.duration = duration;
        this.distance = distance;
        this.calories = calories;
        this.activityDate = activityDate;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUserName() {
        return userName;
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

    public LocalDateTime getActivityDate() {
        return activityDate;
    }
}