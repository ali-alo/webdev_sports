package webdev.sport_together.model;

import jakarta.persistence.*;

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

    @Column(nullable = false)
    private String password;

    private Integer age;
    private String sex;
    private Double height;
    private Double weight;
    private String fitnessLevel;
    private String personalGoal;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) throws Exception {
        if (name == null || name.length() == 0) {
            throw new Exception("Name must be provided");
        }

        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) throws Exception {
        if (email == null || email.length() == 0) {
            throw new Exception("Email must be provided");
        }

        // very simple and naive email validation.
        if (!email.contains("@")) {
            throw new Exception("Invalid email");
        }

        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    // Is hashed, so it is okay
    public void setPassword(String password) {
        this.password = password;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) throws Exception {
        if (age < 10) {
            throw new Exception("Sorry, too small. Age must be at above 10 y.o.");
        }

        if (age > 100) {
            throw new Exception(   

        this.age = age;
    }

    public String getSex() {
        return sex;
    }

    public void setSex(String sex) throws Exception {
        if (sex == null) {
            throw new Exception("Sex must be provided");
        }

        sex = sex.toLowerCase();

        // transform for convenience of API
        if (sex == "male") {
            sex = "m";
        } else if (sex == "female") {
            sex = "f";
        }


        if (sex != "m" && sex != "f") {
            throw new Exception("Invalid male type. Must be either male or female.");
        }

        this.sex = sex;
    }

    public Double getHeight() {
        return height;
    }

    public void setHeight(Double height) throws Exception {
        if (height < 40 || height > 280) {
            throw new Exception("Invalid height. Must be between 40 and 280 cm");
        }
        this.height = height;
    }

    public Double getWeight() {
        return weight;
    }

    public void setWeight(Double weight) throws Exception {
        if (weight < 30 || weight > 250) {
            throw new Exception("Invalid weight. Must be between 30 and 250 kg");
        }
        this.weight = weight;
    }

    public String getFitnessLevel() {
        return fitnessLevel;
    }

    public void setFitnessLevel(String fitnessLevel) throws Exception {
        fitnessLevel = fitnessLevel.toLowerCase();
        if (fitnessLevel != "beginner" && fitnessLevel != "intermediate" && fitnessLevel != "advanced") {
            throw new Exception("Invalid fitness level. Must be either Beginner, Intermediate, or Advanced");
        }
        this.fitnessLevel = fitnessLevel;
    }

    public String getPersonalGoal() {
        return personalGoal;
    }

    public void setPersonalGoal(String personalGoal) {
        this.personalGoal = personalGoal;
    }
}
