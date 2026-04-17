package webdev.sport_together.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import webdev.sport_together.dto.AuthResponse;
import webdev.sport_together.dto.UserLoginRequest;
import webdev.sport_together.dto.UserProfileResponse;
import webdev.sport_together.dto.UserRegisterRequest;
import webdev.sport_together.dto.UserUpdateRequest;
import webdev.sport_together.model.User;
import webdev.sport_together.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<CommandEndpointResult> registerUser(@RequestBody UserRegisterRequest request) {
        var result = userService.registerUser(request);

        if (result.isSuccess()) {
            var location = URI.create("/api/users/" + result.getValue());
            return ResponseEntity
                    .created(location)
                    .body(new CommandEndpointResult(true, ""));
        }

        return ResponseEntity
                .badRequest()
                .body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginUser(@RequestBody UserLoginRequest request) {
        var result = userService.loginUser(request);

        if (result.isSuccess()) {
            return ResponseEntity.ok(result);
        }

        return ResponseEntity.badRequest().body(result);
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(Authentication authentication) {
        var email = authentication.getName();
        return ResponseEntity.ok(userService.getMyProfile(email));
    }

    @PutMapping("/me")
    public ResponseEntity<CommandEndpointResult> updateMyProfile(
            Authentication authentication,
            @RequestBody UserUpdateRequest request
    ) {
        var email = authentication.getName();
        var result = userService.updateMyProfile(email, request);

        if (result.isSuccess()) {
            return ResponseEntity.ok(new CommandEndpointResult(true, ""));
        }

        return ResponseEntity
                .badRequest()
                .body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @GetMapping
    public ResponseEntity<GetEndpointResult<List<User>>> getAllUsers() {
        var users = userService.getAllUsers();
        return ResponseEntity.ok(new GetEndpointResult<>(true, users, ""));
    }
}