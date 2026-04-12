package webdev.sport_together.shared;


public final class GenericResult<T> extends Result {
    private T value;

    private GenericResult(T value, Boolean success, String errorMessage) throws Exception {
        super(success, errorMessage);
        this.value = value;
    }

    public T getValue() {
        return value;
    }

    public static <T> GenericResult<T> success(T value) {
        GenericResult<T> result = null;
        try {
            result = new GenericResult<T>(value, true, null);
        } catch (Exception e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
        }

        return result;
    }

    public  static <T> GenericResult<T> failureGeneric(String errorMessage) {
        GenericResult<T> result = null;
        try {
            result = new GenericResult<T>(null, false, errorMessage);
        } catch (Exception e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
        }

        return result;
    }
}