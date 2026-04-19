package webdev.sport_together.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import webdev.sport_together.dto.ChallengeLeaderboardEntryResponse;
import webdev.sport_together.dto.ChallengeResponse;
import webdev.sport_together.dto.CreateChallengeRequest;
import webdev.sport_together.service.ChallengeService;

@RestController
@RequestMapping("/api/challenges")
public class ChallengeController {

    private final ChallengeService challengeService;

    public ChallengeController(ChallengeService challengeService) {
        this.challengeService = challengeService;
    }

    @PostMapping
    public ResponseEntity<CommandEndpointResult> createChallenge(
            @RequestBody CreateChallengeRequest request,
            Authentication authentication) {
        var email = authentication.getName();
        var result = challengeService.createChallenge(email, request);

        if (result.isSuccess()) {
            var location = URI.create("/api/challenges/" + result.getValue());
            return ResponseEntity
                    .created(location)
                    .body(new CommandEndpointResult(true, ""));
        }

        return ResponseEntity
                .badRequest()
                .body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @GetMapping
    public ResponseEntity<GetEndpointResult<List<ChallengeResponse>>> getAllChallenges() {
        var challenges = challengeService.getAllChallenges();
        return ResponseEntity.ok(new GetEndpointResult<>(true, challenges, ""));
    }

    @PostMapping("/{challengeId}/join")
    public ResponseEntity<CommandEndpointResult> joinChallenge(
            @PathVariable Long challengeId,
            Authentication authentication) {
        var email = authentication.getName();
        var result = challengeService.joinChallenge(email, challengeId);

        return result.isSuccess()
                ? ResponseEntity.accepted().body(new CommandEndpointResult(true, ""))
                : ResponseEntity.badRequest().body(new CommandEndpointResult(false, result.getErrorMessage()));
    }

    @GetMapping("/{challengeId}/leaderboard")
    public ResponseEntity<GetEndpointResult<List<ChallengeLeaderboardEntryResponse>>> getChallengeLeaderboard(
            @PathVariable Long challengeId) {
        var result = challengeService.getChallengeLeaderboard(challengeId);

        return result.isFailure()
                ? ResponseEntity.badRequest()
                        .body(new GetEndpointResult<>(false, null, result.getErrorMessage()))
                : ResponseEntity.ok(new GetEndpointResult<>(true, result.getValue(), ""));
    }

    @GetMapping("/me")
    public ResponseEntity<GetEndpointResult<List<ChallengeResponse>>> getMyChallenges(
            Authentication authentication) {
        var email = authentication.getName();
        var challenges = challengeService.getMyChallenges(email);
        return ResponseEntity.ok(new GetEndpointResult<>(true, challenges, ""));
    }

    @GetMapping("/{challengeId}")
    public ResponseEntity<GetEndpointResult<ChallengeResponse>> getChallenge(
            @PathVariable Long challengeId) {
        var result = challengeService.getChallenge(challengeId);

        return result.isFailure()
                ? ResponseEntity.badRequest()
                        .body(new GetEndpointResult<>(false, null, result.getErrorMessage()))
                : ResponseEntity.ok(new GetEndpointResult<>(true, result.getValue(), ""));
    }
}
