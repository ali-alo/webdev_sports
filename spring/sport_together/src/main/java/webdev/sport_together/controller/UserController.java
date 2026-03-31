package webdev.sport_together.controller;

import java.net.URI;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import webdev.sport_together.dto.UserRegisterRequest;
import webdev.sport_together.model.User;
import webdev.sport_together.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<CommandEndpointResult> registerUser(@RequestBody UserRegisterRequest request) {
        var result = userService.RegisterUser(request);
        if (result.isSuccess()) {
            var location = URI.create("/api/users/" + result.getValue());
            return ResponseEntity.created(location).build();
        }

        return ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    // this is a temp endpoing just to test the insert logic, later will be removed.
    @GetMapping()
    public ResponseEntity<GetEndpointResult<List<User>>> getAllUsers() {
        var users = userService.getAllUsers();
        return ResponseEntity.ok(new GetEndpointResult<>(true, users, ""));
    }

}
