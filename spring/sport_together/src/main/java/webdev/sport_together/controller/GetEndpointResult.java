package webdev.sport_together.controller;

public class GetEndpointResult<T> {
    private Boolean success;
    private T data;
    private String errorMessage;

    public Boolean getSuccess() {
        return success;
    }

    public T getData() {
        return data;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public GetEndpointResult(Boolean success, T data, String errorMessage) {
        this.success = success;
        this.data = data;
        this.errorMessage = errorMessage;
    }
}
