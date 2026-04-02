package webdev.sport_together.dto;

public class AuthResponse {
    private boolean success;
    private String errorMessage;
    private Long userId;
    private String name;
    private String email;

    public AuthResponse(boolean success, String errorMessage, Long userId, String name, String email) {
        this.success = success;
        this.errorMessage = errorMessage;
        this.userId = userId;
        this.name = name;
        this.email = email;
    }

    public boolean isSuccess() {
        return success;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public Long getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }
}