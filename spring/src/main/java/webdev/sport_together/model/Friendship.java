package webdev.sport_together.model;

import jakarta.persistence.*;

@Entity
@Table(name = "friendships")
public class Friendship {

    public static final String STATUS_PENDING = "pending";
    public static final String STATUS_ACCEPTED = "accepted";
    public static final String STATUS_DECLINED = "declined";
    public static final String STATUS_CANCELED = "canceled";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @ManyToOne
    @JoinColumn(name = "receiver_id", nullable = false)
    private User receiver;

    @Column(nullable = false)
    private String status;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getSender() {
        return sender;
    }

    public void setSender(User sender) {
        this.sender = sender;
    }

    public User getReceiver() {
        return receiver;
    }

    public void setReceiver(User receiver) {
        this.receiver = receiver;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) throws Exception {
        if (status == null || status.trim().isEmpty()) {
            throw new Exception("Status is required");
        }

        status = status.trim().toLowerCase();

        if (!status.equals(STATUS_PENDING)
                && !status.equals(STATUS_ACCEPTED)
                && !status.equals(STATUS_DECLINED)
                && !status.equals(STATUS_CANCELED)) {
            throw new Exception("Invalid friendship status");
        }

        this.status = status;
    }

    public boolean isPending() {
        return STATUS_PENDING.equals(status);
    }
}