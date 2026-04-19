package webdev.sport_together.dto;

public class WeatherTodayResponse {
    private String city;
    private String date;
    private Double minTemperature;
    private Double maxTemperature;
    private String condition;

    public WeatherTodayResponse(String city, String date, Double minTemperature,
            Double maxTemperature, String condition) {
        this.city = city;
        this.date = date;
        this.minTemperature = minTemperature;
        this.maxTemperature = maxTemperature;
        this.condition = condition;
    }

    public String getCity() {
        return city;
    }

    public String getDate() {
        return date;
    }

    public Double getMinTemperature() {
        return minTemperature;
    }

    public Double getMaxTemperature() {
        return maxTemperature;
    }

    public String getCondition() {
        return condition;
    }
}
