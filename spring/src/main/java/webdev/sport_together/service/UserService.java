package webdev.sport_together.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import webdev.sport_together.dto.AuthResponse;
import webdev.sport_together.dto.UserLoginRequest;
import webdev.sport_together.dto.UserProfileResponse;
import webdev.sport_together.dto.UserRegisterRequest;
import webdev.sport_together.dto.UserUpdateRequest;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.User;
import webdev.sport_together.shared.GenericResult;

@Service
public class UserService {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepo,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public User findByEmail(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public UserProfileResponse toProfileResponse(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAge(),
                user.getSex(),
                user.getHeight(),
                user.getWeight(),
                user.getFitnessLevel(),
                user.getPersonalGoal()
        );
    }

    public GenericResult<Long> registerUser(UserRegisterRequest request) {
        if (request.getEmail() == null) {
            return GenericResult.failureGeneric("Email must be provided");
        }

        var email = request.getEmail().trim().toLowerCase();
        Optional<User> userExists = userRepo.findByEmail(email);

        if (userExists.isPresent()) {
            return GenericResult.failureGeneric("User with this email already exists");
        }

        var user = new User();

        try {
            if (request.getPassword() == null || request.getPassword().length() < 3) {
                throw new Exception("Password length must be at least 3 characters.");
            }

            user.setName(request.getName());
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(request.getPassword()));

            if (request.getAge() != null) user.setAge(request.getAge());
            if (request.getSex() != null && !request.getSex().isBlank()) user.setSex(request.getSex());
            if (request.getHeight() != null) user.setHeight(request.getHeight());
            if (request.getWeight() != null) user.setWeight(request.getWeight());
            if (request.getFitnessLevel() != null && !request.getFitnessLevel().isBlank()) {
                user.setFitnessLevel(request.getFitnessLevel());
            }
            user.setPersonalGoal(request.getPersonalGoal());

        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }

        userRepo.save(user);
        return GenericResult.success(user.getId());
    }

    public AuthResponse loginUser(UserLoginRequest request) {
        if (request.getEmail() == null || request.getPassword() == null) {
            return new AuthResponse(false, "Email and password are required", null, null, null, null);
        }

        var email = request.getEmail().trim().toLowerCase();
        var userOptional = userRepo.findByEmail(email);

        if (userOptional.isEmpty()) {
            return new AuthResponse(false, "Invalid email or password", null, null, null, null);
        }

        var user = userOptional.get();

        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());

        if (!passwordMatches) {
            return new AuthResponse(false, "Invalid email or password", null, null, null, null);
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());

        return new AuthResponse(true, "", user.getId(), user.getName(), user.getEmail(), token);
    }

    public UserProfileResponse getMyProfile(String email) {
        var user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return toProfileResponse(user);
    }

    public GenericResult<Void> updateMyProfile(String email, UserUpdateRequest request) {
        var user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        try {
            if (request.getName() != null) user.setName(request.getName());
            if (request.getAge() != null) user.setAge(request.getAge());
            if (request.getSex() != null && !request.getSex().isBlank()) user.setSex(request.getSex());
            if (request.getHeight() != null) user.setHeight(request.getHeight());
            if (request.getWeight() != null) user.setWeight(request.getWeight());
            if (request.getFitnessLevel() != null && !request.getFitnessLevel().isBlank()) {
                user.setFitnessLevel(request.getFitnessLevel());
            }
            if (request.getPersonalGoal() != null) user.setPersonalGoal(request.getPersonalGoal());

            userRepo.save(user);
            return GenericResult.success(null);

        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }
    }

    public List<User> getAllUsers() {
        return userRepo.findAll();
    }
}