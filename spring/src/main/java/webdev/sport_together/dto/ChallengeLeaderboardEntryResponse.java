package webdev.sport_together.dto;

public class ChallengeLeaderboardEntryResponse {
    private Integer rank;
    private Long userId;
    private String userName;
    private Double score;

    public ChallengeLeaderboardEntryResponse(Integer rank, Long userId, String userName, Double score) {
        this.rank = rank;
        this.userId = userId;
        this.userName = userName;
        this.score = score;
    }

    public Integer getRank() {
        return rank;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUserName() {
        return userName;
    }

    public Double getScore() {
        return score;
    }
}
