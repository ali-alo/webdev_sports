package webdev.sport_together.dto;

import java.time.LocalDateTime;

public class BadgeResponse {
    private Long id;
    private String code;
    private String name;
    private String description;
    private LocalDateTime unlockedAt;

    public BadgeResponse(Long id, String code, String name, String description, LocalDateTime unlockedAt) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.description = description;
        this.unlockedAt = unlockedAt;
    }

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public LocalDateTime getUnlockedAt() {
        return unlockedAt;
    }
}