package webdev.sport_together.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import webdev.sport_together.dto.BadgeResponse;
import webdev.sport_together.service.BadgeService;

import java.util.List;

@RestController
@RequestMapping("/api/badges")
public class BadgeController {

    private final BadgeService badgeService;

    public BadgeController(BadgeService badgeService) {
        this.badgeService = badgeService;
    }

    @GetMapping
    public ResponseEntity<List<BadgeResponse>> listMyBadges(Authentication authentication) {
        var email = authentication.getName();
        return ResponseEntity.ok(badgeService.listUserBadges(email));
    }

    @PostMapping("/check")
    public ResponseEntity<List<BadgeResponse>> checkAndUnlock(Authentication authentication) {
        var email = authentication.getName();
        return ResponseEntity.ok(badgeService.checkAndUnlock(email));
    }
}