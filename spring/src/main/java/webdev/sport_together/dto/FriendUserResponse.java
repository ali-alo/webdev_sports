package webdev.sport_together.dto;

public class FriendUserResponse {
    private Long id;
    private String name;
    private String email;
    private String fitnessLevel;

    public FriendUserResponse(Long id, String name, String email, String fitnessLevel) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.fitnessLevel = fitnessLevel;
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
}