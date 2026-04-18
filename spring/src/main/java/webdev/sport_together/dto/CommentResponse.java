package webdev.sport_together.dto;

import java.time.LocalDateTime;

public class CommentResponse {
    private Long id;
    private Long userId;
    private String userName;
    private Long activityId;
    private String text;
    private LocalDateTime createdAt;

    public CommentResponse(Long id, Long userId, String userName, Long activityId,
            String text, LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.userName = userName;
        this.activityId = activityId;
        this.text = text;
        this.createdAt = createdAt;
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

    public Long getActivityId() {
        return activityId;
    }

    public String getText() {
        return text;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
