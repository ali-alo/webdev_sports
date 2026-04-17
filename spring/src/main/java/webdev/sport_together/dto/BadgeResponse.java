package webdev.sport_together.dto;

public class BadgeResponse {

    private String name;
    private String description;

    public BadgeResponse(String name, String description) {
        this.name = name;
        this.description = description;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }
}