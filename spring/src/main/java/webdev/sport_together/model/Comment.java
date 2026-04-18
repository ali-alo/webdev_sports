package webdev.sport_together.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "comments")
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id", nullable = false)
    private Activity activity;

    @Column(nullable = false, length = 500)
    private String text;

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

    public String getText() {
        return text;
    }

    public void setText(String text) throws Exception {
        if (text == null || text.trim().isEmpty()) {
            throw new Exception("Comment text is required");
        }

        if (text.length() > 500) {
            throw new Exception("Comment text must be shorter than 500 characters");
        }

        this.text = text.trim();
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
