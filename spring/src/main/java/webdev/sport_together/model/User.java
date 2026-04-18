package webdev.sport_together.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    private Integer age;
    private String sex;
    private Double height;
    private Double weight;
    private String fitnessLevel;
    private String personalGoal;

    @JsonIgnore
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Activity> activities = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Reaction> reactions = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "sender", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Friendship> sentFriendships = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "receiver", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Friendship> receivedFriendships = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "creator", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Challenge> createdChallenges = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ChallengeParticipation> challengeParticipations = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) throws Exception {
        if (name == null || name.trim().isEmpty()) {
            throw new Exception("Name must be provided");
        }
        this.name = name.trim();
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) throws Exception {
        if (email == null || email.trim().isEmpty()) {
            throw new Exception("Email must be provided");
        }

        email = email.trim().toLowerCase();

        if (!email.contains("@")) {
            throw new Exception("Invalid email");
        }

        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) throws Exception {
        if (password == null || password.isBlank()) {
            throw new Exception("Password must be provided");
        }
        this.password = password;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) throws Exception {
        if (age == null) {
            this.age = null;
            return;
        }

        if (age < 10) {
            throw new Exception("Age must be at least 10.");
        }

        if (age > 100) {
            throw new Exception("Age must be below 100.");
        }

        this.age = age;
    }

    public String getSex() {
        return sex;
    }

    public void setSex(String sex) throws Exception {
        if (sex == null || sex.trim().isEmpty()) {
            this.sex = null;
            return;
        }

        sex = sex.trim().toLowerCase();

        if (sex.equals("male")) {
            sex = "m";
        } else if (sex.equals("female")) {
            sex = "f";
        }

        if (!sex.equals("m") && !sex.equals("f")) {
            throw new Exception("Invalid sex. Must be male/female or m/f.");
        }

        this.sex = sex;
    }

    public Double getHeight() {
        return height;
    }

    public void setHeight(Double height) throws Exception {
        if (height == null) {
            this.height = null;
            return;
        }

        if (height < 40 || height > 280) {
            throw new Exception("Invalid height. Must be between 40 and 280 cm.");
        }

        this.height = height;
    }

    public Double getWeight() {
        return weight;
    }

    public void setWeight(Double weight) throws Exception {
        if (weight == null) {
            this.weight = null;
            return;
        }

        if (weight < 25 || weight > 250) {
            throw new Exception("Invalid weight. Must be between 25 and 250 kg.");
        }

        this.weight = weight;
    }

    public String getFitnessLevel() {
        return fitnessLevel;
    }

    public void setFitnessLevel(String fitnessLevel) throws Exception {
        if (fitnessLevel == null || fitnessLevel.trim().isEmpty()) {
            this.fitnessLevel = null;
            return;
        }

        fitnessLevel = fitnessLevel.trim().toLowerCase();

        if (!fitnessLevel.equals("beginner")
                && !fitnessLevel.equals("intermediate")
                && !fitnessLevel.equals("advanced")) {
            throw new Exception("Invalid fitness level. Must be beginner, intermediate, or advanced.");
        }

        this.fitnessLevel = fitnessLevel;
    }

    public String getPersonalGoal() {
        return personalGoal;
    }

    public void setPersonalGoal(String personalGoal) {
        this.personalGoal = personalGoal;
    }

    public List<Activity> getActivities() {
        return activities;
    }

    public List<Comment> getComments() {
        return comments;
    }

    public List<Reaction> getReactions() {
        return reactions;
    }

    public List<Friendship> getSentFriendships() {
        return sentFriendships;
    }

    public List<Friendship> getReceivedFriendships() {
        return receivedFriendships;
    }

    public List<Challenge> getCreatedChallenges() {
        return createdChallenges;
    }

    public List<ChallengeParticipation> getChallengeParticipations() {
        return challengeParticipations;
    }
}