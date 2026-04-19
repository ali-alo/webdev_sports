package webdev.sport_together.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import webdev.sport_together.dto.ChallengeLeaderboardEntryResponse;
import webdev.sport_together.dto.ChallengeResponse;
import webdev.sport_together.dto.CreateChallengeRequest;
import webdev.sport_together.jpa.ActivityRepository;
import webdev.sport_together.jpa.ChallengeParticipationRepository;
import webdev.sport_together.jpa.ChallengeRepository;
import webdev.sport_together.jpa.UserRepository;
import webdev.sport_together.model.Activity;
import webdev.sport_together.model.Challenge;
import webdev.sport_together.model.ChallengeParticipation;
import webdev.sport_together.model.User;
import webdev.sport_together.shared.GenericResult;
import webdev.sport_together.shared.Result;

@Service
public class ChallengeService {

    private final ChallengeRepository challengeRepository;
    private final ChallengeParticipationRepository challengeParticipationRepository;
    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;

    public ChallengeService(ChallengeRepository challengeRepository,
            ChallengeParticipationRepository challengeParticipationRepository,
            UserRepository userRepository,
            ActivityRepository activityRepository) {
        this.challengeRepository = challengeRepository;
        this.challengeParticipationRepository = challengeParticipationRepository;
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
    }

    public GenericResult<Long> createChallenge(String creatorEmail, CreateChallengeRequest request) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Challenge challenge = new Challenge();

        try {
            challenge.setTitle(request.getTitle());
            challenge.setDescription(request.getDescription());
            challenge.setSportType(request.getSportType());
            challenge.setMetric(request.getMetric());
            challenge.setStartDate(request.getStartDate());
            challenge.setEndDate(request.getEndDate());
            challenge.setCreator(creator);
            challengeRepository.save(challenge);

            ChallengeParticipation creatorParticipation = new ChallengeParticipation();
            creatorParticipation.setChallenge(challenge);
            creatorParticipation.setUser(creator);
            challengeParticipationRepository.save(creatorParticipation);
        } catch (Exception ex) {
            return GenericResult.failureGeneric(ex.getMessage());
        }

        return GenericResult.success(challenge.getId());
    }

    public List<ChallengeResponse> getAllChallenges() {
        return challengeRepository.findAll()
                .stream()
                .sorted((a, b) -> b.getId().compareTo(a.getId()))
                .map(this::toChallengeResponse)
                .toList();
    }

    public Result joinChallenge(String userEmail, Long challengeId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        Challenge challenge = challengeRepository.findById(challengeId)
                .orElse(null);

        if (challenge == null) {
            return Result.failure("Challenge not found");
        }

        if (LocalDate.now().isAfter(challenge.getEndDate())) {
            return Result.failure("Challenge already ended and can no longer be joined");
        }

        var existingParticipation = challengeParticipationRepository.findByChallengeAndUser(challenge, user)
                .orElse(null);

        if (existingParticipation != null) {
            return Result.failure("User already joined this challenge");
        }

        ChallengeParticipation participation = new ChallengeParticipation();

        try {
            participation.setChallenge(challenge);
            participation.setUser(user);
            challengeParticipationRepository.save(participation);
        } catch (Exception ex) {
            return Result.failure(ex.getMessage());
        }

        return Result.success();
    }

    public GenericResult<List<ChallengeLeaderboardEntryResponse>> getChallengeLeaderboard(Long challengeId) {
        Challenge challenge = challengeRepository.findById(challengeId)
                .orElse(null);

        if (challenge == null) {
            return GenericResult.failureGeneric("Challenge not found");
        }

        List<ChallengeParticipation> participants = challengeParticipationRepository.findByChallenge(challenge);

        LocalDateTime start = challenge.getStartDate().atStartOfDay();
        LocalDateTime end = challenge.getEndDate().atTime(LocalTime.MAX);

        List<LeaderboardRow> rows = new ArrayList<>();

        for (ChallengeParticipation participation : participants) {
            User user = participation.getUser();

            List<Activity> activities = activityRepository.findByUserAndSportTypeAndActivityDateBetween(
                    user,
                    challenge.getSportType(),
                    start,
                    end);

            double score;

            if (Challenge.METRIC_DISTANCE.equals(challenge.getMetric())) {
                score = activities.stream()
                        .map(Activity::getDistance)
                        .filter(distance -> distance != null)
                        .mapToDouble(Double::doubleValue)
                        .sum();
            } else {
                score = activities.stream()
                        .map(Activity::getDuration)
                        .filter(duration -> duration != null)
                        .mapToDouble(Integer::doubleValue)
                        .sum();
            }

            rows.add(new LeaderboardRow(user.getId(), user.getName(), score));
        }

        rows.sort(Comparator
                .comparingDouble(LeaderboardRow::score).reversed()
                .thenComparing(LeaderboardRow::userName));

        List<ChallengeLeaderboardEntryResponse> leaderboard = new ArrayList<>();
        for (int i = 0; i < rows.size(); i++) {
            LeaderboardRow row = rows.get(i);
            leaderboard.add(new ChallengeLeaderboardEntryResponse(
                    i + 1,
                    row.userId(),
                    row.userName(),
                    row.score()));
        }

        return GenericResult.success(leaderboard);
    }

    private ChallengeResponse toChallengeResponse(Challenge challenge) {
        long participantCount = challengeParticipationRepository.findByChallenge(challenge).size();

        return new ChallengeResponse(
                challenge.getId(),
                challenge.getTitle(),
                challenge.getDescription(),
                challenge.getSportType(),
                challenge.getMetric(),
                challenge.getStartDate(),
                challenge.getEndDate(),
                challenge.getCreator().getId(),
                challenge.getCreator().getName(),
                participantCount);
    }

    private record LeaderboardRow(Long userId, String userName, Double score) {
    }

    public List<ChallengeResponse> getMyChallenges(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return challengeParticipationRepository.findByUser(user)
                .stream()
                .map(ChallengeParticipation::getChallenge)
                .map(this::toChallengeResponse)
                .toList();
    }

    public GenericResult<ChallengeResponse> getChallenge(Long challengeId) {
        Challenge challenge = challengeRepository.findById(challengeId)
                .orElse(null);

        if (challenge == null) {
            return GenericResult.failureGeneric("Challenge not found");
        }

        return GenericResult.success(toChallengeResponse(challenge));
    }
}
