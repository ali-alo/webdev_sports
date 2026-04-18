package webdev.sport_together.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Entity
@Table(name = "reactions", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "user_id", "activity_id", "reaction_type" })
})
public class Reaction {

    private static final Set<String> VALID_REACTIONS = Stream
            .of("like", "love", "haha", "wow", "sad", "angry")
            .collect(Collectors.toCollection(HashSet::new));

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id", nullable = false)
    private Activity activity;

    @Column(nullable = false)
    private String reactionType;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) throws Exception {
        if (user == null) {
            throw new Exception("User is required");
        }
        this.user = user;
    }

    public Activity getActivity() {
        return activity;
    }

    public void setActivity(Activity activity) throws Exception {
        if (activity == null) {
            throw new Exception("Activity is required");
        }
        this.activity = activity;
    }

    public String getReactionType() {
        return reactionType;
    }

    public void setReactionType(String reactionType) throws Exception {
        if (reactionType == null || reactionType.trim().isEmpty()) {
            throw new Exception("Reaction type is required");
        }

        reactionType = reactionType.trim().toLowerCase();

        if (!VALID_REACTIONS.contains(reactionType)) {
            throw new Exception("Invalid reaction type. Must be one of: " + String.join(", ", VALID_REACTIONS));
        }

        this.reactionType = reactionType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) throws Exception {
        if (createdAt == null) {
            throw new Exception("Created at is required");
        }
        this.createdAt = createdAt;
    }
}
