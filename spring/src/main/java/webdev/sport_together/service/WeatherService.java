package webdev.sport_together.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import webdev.sport_together.dto.WeatherTodayResponse;
import webdev.sport_together.shared.GenericResult;

@Service
public class WeatherService {

    private static final String CITY = "Toulouse";
    private static final String GEO_SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";
    private static final String WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
    private static final String ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive";

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public WeatherService() {
        this.httpClient = HttpClient.newHttpClient();
        this.objectMapper = new ObjectMapper();
    }

    public GenericResult<WeatherTodayResponse> getTodayWeatherForToulouse() {
        return getWeatherForToulouse(LocalDate.now());
    }

    public GenericResult<WeatherTodayResponse> getWeatherForToulouse(LocalDate targetDate) {
        if (targetDate == null) {
            return GenericResult.failureGeneric("Target date is required");
        }

        var coordinatesResult = getCoordinatesForCity(CITY);
        if (coordinatesResult.isFailure()) {
            return GenericResult.failureGeneric(coordinatesResult.getErrorMessage());
        }

        Coordinates coords = coordinatesResult.getValue();

        if (targetDate.isBefore(LocalDate.now())) {
            return getArchivedWeatherForCoordinates(CITY, coords.latitude, coords.longitude, targetDate);
        }

        return getForecastWeatherForCoordinates(CITY, coords.latitude, coords.longitude);
    }

    private GenericResult<Coordinates> getCoordinatesForCity(String city) {
        var url = GEO_SEARCH_URL + "?name=" + city + "&count=1&language=en&format=json";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                return GenericResult.failureGeneric("Failed to fetch geocoding data from open-meteo");
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode results = root.path("results");

            if (results.isEmpty() || results.get(0) == null) {
                return GenericResult.failureGeneric("City not found in geocoding API");
            }

            double latitude = results.get(0).path("latitude").asDouble();
            double longitude = results.get(0).path("longitude").asDouble();

            return GenericResult.success(new Coordinates(latitude, longitude));
        } catch (Exception ex) {
            return GenericResult.failureGeneric("Failed to fetch geocoding data: " + ex.getMessage());
        }
    }

    private GenericResult<WeatherTodayResponse> getForecastWeatherForCoordinates(String city, double latitude,
            double longitude) {
        var url = String.format(
                "%s?latitude=%.4f&longitude=%.4f&current=weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%%2FParis&forecast_days=1",
                WEATHER_URL, latitude, longitude);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                return GenericResult.failureGeneric("Failed to fetch weather data from open-meteo");
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode daily = root.path("daily");

            if (daily.isMissingNode()) {
                return GenericResult.failureGeneric("Weather API response missing daily data");
            }

            JsonNode timeArray = daily.path("time");
            JsonNode minTempArray = daily.path("temperature_2m_min");
            JsonNode maxTempArray = daily.path("temperature_2m_max");
            JsonNode weatherCodeArray = daily.path("weather_code");
            JsonNode current = root.path("current");

            if (timeArray.isEmpty() || minTempArray.isEmpty() || maxTempArray.isEmpty()
                    || weatherCodeArray.isEmpty()) {
                return GenericResult.failureGeneric("Weather API response is incomplete");
            }

            String date = timeArray.get(0).asText();
            double minTemp = minTempArray.get(0).asDouble();
            double maxTemp = maxTempArray.get(0).asDouble();
            int weatherCode = current.path("weather_code").isMissingNode()
                    ? weatherCodeArray.get(0).asInt()
                    : current.path("weather_code").asInt();

            String condition = mapWeatherCode(weatherCode);

            return GenericResult.success(new WeatherTodayResponse(
                    city,
                    date,
                    minTemp,
                    maxTemp,
                    condition));
        } catch (Exception ex) {
            return GenericResult.failureGeneric("Failed to fetch weather data: " + ex.getMessage());
        }
    }

    private GenericResult<WeatherTodayResponse> getArchivedWeatherForCoordinates(String city, double latitude,
            double longitude, LocalDate targetDate) {
        var url = String.format(
                "%s?latitude=%.4f&longitude=%.4f&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%%2FParis&start_date=%s&end_date=%s",
                ARCHIVE_URL, latitude, longitude, targetDate, targetDate);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                return GenericResult.failureGeneric("Failed to fetch archived weather data from open-meteo");
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode daily = root.path("daily");

            if (daily.isMissingNode()) {
                return GenericResult.failureGeneric("Archived weather API response missing daily data");
            }

            JsonNode timeArray = daily.path("time");
            JsonNode minTempArray = daily.path("temperature_2m_min");
            JsonNode maxTempArray = daily.path("temperature_2m_max");
            JsonNode weatherCodeArray = daily.path("weather_code");

            if (timeArray.isEmpty() || minTempArray.isEmpty() || maxTempArray.isEmpty() || weatherCodeArray.isEmpty()) {
                return GenericResult.failureGeneric("Archived weather API response is incomplete");
            }

            String date = timeArray.get(0).asText();
            double minTemp = minTempArray.get(0).asDouble();
            double maxTemp = maxTempArray.get(0).asDouble();
            int weatherCode = weatherCodeArray.get(0).asInt();

            String condition = mapWeatherCode(weatherCode);

            return GenericResult.success(new WeatherTodayResponse(
                    city,
                    date,
                    minTemp,
                    maxTemp,
                    condition));
        } catch (Exception ex) {
            return GenericResult.failureGeneric("Failed to fetch archived weather data: " + ex.getMessage());
        }
    }

    // code mapping according to open-meteo
    private String mapWeatherCode(int code) {
        return switch (code) {
            case 0 -> "clear";
            case 1, 2, 3 -> "partly cloudy";
            case 45, 48 -> "fog";
            case 51, 53, 55, 56, 57 -> "drizzle";
            case 61, 63, 65, 66, 67 -> "rain";
            case 71, 73, 75, 77 -> "snow";
            case 80, 81, 82 -> "rain showers";
            case 85, 86 -> "snow showers";
            case 95, 96, 99 -> "thunderstorm";
            default -> "unknown";
        };
    }

    private record Coordinates(double latitude, double longitude) {
    }
}
