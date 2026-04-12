package webdev.sport_together.controller;

public class CommandEndpointResult {
    private String errorMessage;

    public String getErrorMessage() {
        return errorMessage;
    }

    private Boolean success;

    public Boolean getSuccess() {
        return success;
    }

    public CommandEndpointResult(Boolean success, String errorMessage) {
        this.errorMessage = errorMessage;
        this.success = success;
    }
}
