package webdev.sport_together.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Entity
@Table(name = "challenges")
public class Challenge {

    public static final String METRIC_DISTANCE = "distance";
    public static final String METRIC_DURATION = "duration";

    private static final Set<String> SPORT_TYPES = Stream.of("running",
            "cycling", "swimming", "walking", "skiing", "snowboarding", "skating", "jogging")
            .collect(Collectors.toCollection(HashSet::new));

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private String sportType;

    @Column(nullable = false)
    private String metric;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @ManyToOne
    @JoinColumn(name = "creator_id", nullable = false)
    private User creator;

    @JsonIgnore
    @OneToMany(mappedBy = "challenge", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ChallengeParticipation> participations = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) throws Exception {
        if (title == null || title.trim().isEmpty()) {
            throw new Exception("Title is required");
        }

        if (title.trim().length() > 150) {
            throw new Exception("Title length must be shorter than 150 characters");
        }

        this.title = title.trim();
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) throws Exception {
        if (description == null || description.trim().isEmpty()) {
            this.description = null;
            return;
        }

        if (description.length() > 1000) {
            throw new Exception("Description length must be shorter than 1000 characters");
        }

        this.description = description.trim();
    }

    public String getSportType() {
        return sportType;
    }

    public void setSportType(String sportType) throws Exception {
        if (sportType == null || sportType.trim().isEmpty()) {
            throw new Exception("Sport type is required");
        }

        sportType = sportType.trim().toLowerCase();
        if (!SPORT_TYPES.contains(sportType)) {
            throw new Exception("Invalid sport type");
        }

        this.sportType = sportType;
    }

    public String getMetric() {
        return metric;
    }

    public void setMetric(String metric) throws Exception {
        if (metric == null || metric.trim().isEmpty()) {
            throw new Exception("Metric is required");
        }

        metric = metric.trim().toLowerCase();
        if (!metric.equals(METRIC_DISTANCE) && !metric.equals(METRIC_DURATION)) {
            throw new Exception("Metric must be either distance or duration");
        }

        this.metric = metric;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) throws Exception {
        if (startDate == null) {
            throw new Exception("Start date is required");
        }

        var today = LocalDate.now();
        if (startDate.isBefore(today)) {
            throw new Exception("Start date cannot be a past date");
        }

        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) throws Exception {
        if (endDate == null) {
            throw new Exception("End date is required");
        }

        if (startDate != null && endDate.isBefore(startDate)) {
            throw new Exception("End date must be after or equal to start date");
        }

        this.endDate = endDate;
    }

    public User getCreator() {
        return creator;
    }

    public void setCreator(User creator) throws Exception {
        if (creator == null) {
            throw new Exception("Creator is required");
        }

        this.creator = creator;
    }

    public List<ChallengeParticipation> getParticipations() {
        return participations;
    }
}