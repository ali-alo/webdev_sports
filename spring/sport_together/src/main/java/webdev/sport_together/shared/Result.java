package webdev.sport_together.shared;


// my Result pattern implementation
public class Result {
    private String errorMessage;
    private Boolean success;

    protected Result(Boolean success, String errorMessage) throws Exception {
        if (success && errorMessage != null || 
            !success && errorMessage == null
        ) {
            throw new Exception("Invalid construction of the Result pattern");
        }

        this.success = success;
        this.errorMessage = errorMessage;
    }

    public Boolean isSuccess() {
        return success;
    }

    public Boolean isFailure() {
        return !isSuccess();
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public static Result success() {
        Result result = null;
        try {
            result = new Result(true, null);
        } catch (Exception e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
        } 

        return result;
    }


    public static Result failure(String errorMessage) {
        Result result = null;

        try {
            result = new Result(false, errorMessage);
        } catch (Exception e) {
            e.printStackTrace();
        } 

        return result;
    }
}
