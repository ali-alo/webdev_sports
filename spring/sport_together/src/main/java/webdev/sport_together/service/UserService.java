package webdev.sport_together.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import webdev.sport_together.dto.UserRegisterRequest;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.User;
import webdev.sport_together.shared.GenericResult;
import webdev.sport_together.shared.Result;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public GenericResult<Long> RegisterUser(UserRegisterRequest request) {
        var userExists = userRepo.findByEmail(request.getEmail());

        if (!userExists.isEmpty()) {
            return GenericResult.failureGeneric("User with this email already exists");
        }

        var user = new User();
        try {
            if (request.getPassword().length() < 3) {
                throw new Exception("Password length must be at least 3 characters.");
            }
            var hashedPassword = passwordEncoder.encode(request.getPassword());
            user.setPassword(hashedPassword);

            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setAge(request.getAge());
            user.setSex(request.getSex());
            user.setHeight(request.getHeight());
            user.setWeight(request.getWeight());
            user.setFitnessLevel(request.getFitnessLevel());
            user.setPersonalGoal(request.getPersonalGoal());
            user.setAge(request.getAge());
        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }

        userRepo.save(user);

        return GenericResult.success(user.getId());
    }

    public List<User> getAllUsers() {
        return userRepo.findAll();
    }
}
