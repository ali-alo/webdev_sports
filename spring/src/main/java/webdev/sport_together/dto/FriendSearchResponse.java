package webdev.sport_together.dto;

public class FriendSearchResponse {
    private Long id;
    private String name;
    private String email;
    private String fitnessLevel;
    private String friendshipStatus;

    public FriendSearchResponse(
            Long id,
            String name,
            String email,
            String fitnessLevel,
            String friendshipStatus
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.fitnessLevel = fitnessLevel;
        this.friendshipStatus = friendshipStatus;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getFitnessLevel() {
        return fitnessLevel;
    }

    public String getFriendshipStatus() {
        return friendshipStatus;
    }
}