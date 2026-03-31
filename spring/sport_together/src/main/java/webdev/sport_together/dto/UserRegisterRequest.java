package webdev.sport_together.dto;

public class UserRegisterRequest {
    private String name;
    private String email;
    private String password;
    private Integer age;
    private String sex;
    private Double height;
    private Double weight;
    private String fitnessLevel;
    private String personalGoal;

    public String getName() {
        return name;
    }
    public String getEmail() {
        return email;
    }
    public String getPassword() {
        return password;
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
