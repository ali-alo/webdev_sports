package webdev.sport_together.dto;

import java.time.LocalDateTime;

public class ReactionResponse {
    private Long id;
    private Long userId;
    private String userName;
    private Long activityId;
    private String reactionType;
    private LocalDateTime createdAt;

    public ReactionResponse(Long id, Long userId, String userName, Long activityId,
            String reactionType, LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.userName = userName;
        this.activityId = activityId;
        this.reactionType = reactionType;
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

    public String getReactionType() {
        return reactionType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
