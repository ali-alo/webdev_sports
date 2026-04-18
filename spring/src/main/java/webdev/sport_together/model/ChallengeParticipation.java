package webdev.sport_together.model;

import jakarta.persistence.*;

@Entity
@Table(name = "challenge_participation", uniqueConstraints = {
    @UniqueConstraint(columnNames = { "challenge_id", "user_id" })
})
public class ChallengeParticipation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "challenge_id", nullable = false)
    private Challenge challenge;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Challenge getChallenge() { return challenge; }
    public void setChallenge(Challenge challenge) throws Exception {
        if (challenge == null) {
            throw new Exception("Challenge is required");
        }

        this.challenge = challenge;
    }

    public User getUser() { return user; }
    public void setUser(User user) throws Exception {
        if (user == null) {
            throw new Exception("User is required");
        }

        this.user = user;
    }
}
