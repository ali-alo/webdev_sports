package webdev.sport_together.dto;

public class UserProfileResponse {
    private Long id;
    private String name;
    private String email;
    private Integer age;
    private String sex;
    private Double height;
    private Double weight;
    private String fitnessLevel;
    private String personalGoal;

    public UserProfileResponse(
            Long id,
            String name,
            String email,
            Integer age,
            String sex,
            Double height,
            Double weight,
            String fitnessLevel,
            String personalGoal
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.age = age;
        this.sex = sex;
        this.height = height;
        this.weight = weight;
        this.fitnessLevel = fitnessLevel;
        this.personalGoal = personalGoal;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public Integer getAge() {
        return age;
    }

    public String getSex() {
        return sex;
    }

    public Double getHeight() {
        return height;
    }

    public Double getWeight() {
        return weight;
    }

    public String getFitnessLevel() {
        return fitnessLevel;
    }

    public String getPersonalGoal() {
        return personalGoal;
    }
}