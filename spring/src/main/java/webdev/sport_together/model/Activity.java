package webdev.sport_together.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Month;
import java.util.*;
import java.util.stream.*;

@Entity
@Table(name = "activities")
public class Activity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String sportType;
    private Integer duration;
    private Double distance;
    private Double calories;
    private String notes;
    private LocalDateTime activityDate;
    private Double minTemperature;
    private Double maxTemperature;
    private String weatherCondition;

    private static final Set<String> SPORT_TYPES = Stream.of("running",
            "cycling", "swimming", "walking", "skiing", "snowboarding", "skating", "jogging")
            .collect(Collectors.toCollection(HashSet::new));

        private static final Set<String> WEATHER_CONDITIONS = Stream.of(
            "clear",
            "partly cloudy",
            "fog",
            "drizzle",
            "rain",
            "snow",
            "rain showers",
            "snow showers",
            "thunderstorm",
            "unknown")
            .collect(Collectors.toCollection(HashSet::new));

    private static final LocalDate MIN_DATE = LocalDate.of(2020, Month.JANUARY, 1);

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @JsonIgnore
    @OneToMany(mappedBy = "activity", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "activity", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Reaction> reactions = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public String getSportType() {
        return sportType;
    }

    // Running, Cycling, Swimming, Walking, Skiing, Skating, Snowboarding, Jogging
    public void setSportType(String sportType) throws Exception {
        if (sportType == null) {
            throw new Exception("SportType is required");
        }

        sportType = sportType.trim().toLowerCase();
        if (!SPORT_TYPES.contains(sportType)) {
            throw new Exception("Invalid sport type");
        }

        this.sportType = sportType;
    }

    public Integer getDuration() {
        return duration;
    }

    // duration is in minutes
    public void setDuration(Integer duration) throws Exception {
        if (duration == null) {
            throw new Exception("Duration is required");
        }

        if (duration < 1 || duration > 1000) {
            throw new Exception("Duration must be between 1 and 1000 minutes");
        }

        this.duration = duration;
    }

    public Double getDistance() {
        return distance;
    }

    // distance is in kilometers
    public void setDistance(Double distance) throws Exception {
        if (distance == null) {
            throw new Exception("Distance is required");
        }

        if (distance < 0.1 || distance > 1000) {
            throw new Exception("Distance must be between 0.1 and 1000 kilometers.");
        }

        this.distance = distance;
    }

    public Double getCalories() {
        return calories;
    }

    public void setCalories() throws Exception {
        if (duration == null) {
            return;
        }

        if (sportType == null) {
            this.calories = duration * 5.0;
            return;
        }

        this.calories = switch (sportType) {
            case "running" -> duration * 10.0;
            case "cycling" -> duration * 8.0;
            case "walking" -> duration * 4.0;
            case "swimming" -> duration * 9.0;
            default -> duration * 7.0;
        };
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) throws Exception {
        if (notes != null && notes.length() > 1000) {
            throw new Exception("Notes length must be shorter than 1000 characters");
        }

        this.notes = notes;
    }

    public LocalDateTime getActivityDate() {
        return activityDate;
    }

    public void setActivityDate(LocalDateTime activityDate) throws Exception {
        if (activityDate == null) {
            throw new Exception("Activity date is required");
        }

        LocalDate date = activityDate.toLocalDate();
        LocalDate today = LocalDate.now();

        if (date.isBefore(MIN_DATE) || date.isAfter(today)) {
            throw new Exception(
                    "Activity date must be between " + MIN_DATE + " and today");
        }

        this.activityDate = activityDate;
    }

    public Double getMinTemperature() {
        return minTemperature;
    }

    public void setMinTemperature(Double minTemperature) {
        this.minTemperature = minTemperature;
    }

    public Double getMaxTemperature() {
        return maxTemperature;
    }

    public void setMaxTemperature(Double maxTemperature) {
        this.maxTemperature = maxTemperature;
    }

    public String getWeatherCondition() {
        return weatherCondition;
    }

    public void setWeatherCondition(String weatherCondition) throws Exception {
        if (weatherCondition == null || weatherCondition.trim().isEmpty()) {
            throw new Exception("Weather condition is required");
        }

        weatherCondition = weatherCondition.trim().toLowerCase();

        if (weatherCondition.length() > 100) {
            throw new Exception("Weather condition must be shorter than 100 characters");
        }

        if (!WEATHER_CONDITIONS.contains(weatherCondition)) {
            throw new Exception("Invalid weather condition");
        }

        this.weatherCondition = weatherCondition;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) throws Exception {
        if (user == null) {
            throw new Exception("Failed to set User for the Activity");
        }

        this.user = user;
    }

    public List<Comment> getComments() {
        return comments;
    }

    public List<Reaction> getReactions() {
        return reactions;
    }
}