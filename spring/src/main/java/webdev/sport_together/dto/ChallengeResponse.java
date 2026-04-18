package webdev.sport_together.dto;

import java.time.LocalDate;

public class ChallengeResponse {
    private Long id;
    private String title;
    private String description;
    private String sportType;
    private String metric;
    private LocalDate startDate;
    private LocalDate endDate;
    private Long creatorId;
    private String creatorName;
    private Long participantsCount;

    public ChallengeResponse(Long id, String title, String description, String sportType,
            String metric, LocalDate startDate, LocalDate endDate,
            Long creatorId, String creatorName, Long participantsCount) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.sportType = sportType;
        this.metric = metric;
        this.startDate = startDate;
        this.endDate = endDate;
        this.creatorId = creatorId;
        this.creatorName = creatorName;
        this.participantsCount = participantsCount;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getSportType() {
        return sportType;
    }

    public String getMetric() {
        return metric;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public Long getCreatorId() {
        return creatorId;
    }

    public String getCreatorName() {
        return creatorName;
    }

    public Long getParticipantsCount() {
        return participantsCount;
    }
}
