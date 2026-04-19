package webdev.sport_together.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import webdev.sport_together.dto.WeatherTodayResponse;
import webdev.sport_together.service.WeatherService;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping("/today")
    public ResponseEntity<GetEndpointResult<WeatherTodayResponse>> getTodayWeather() {
        var result = weatherService.getTodayWeatherForToulouse();

        return result.isFailure()
                ? ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                        .body(new GetEndpointResult<>(false, null, result.getErrorMessage()))
                : ResponseEntity.ok(new GetEndpointResult<>(true, result.getValue(), ""));
    }
}
