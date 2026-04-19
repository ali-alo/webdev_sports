package webdev.sport_together.jpa;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import webdev.sport_together.model.Challenge;
import webdev.sport_together.model.ChallengeParticipation;
import webdev.sport_together.model.User;

@Repository
public interface ChallengeParticipationRepository extends JpaRepository<ChallengeParticipation, Long> {
    Optional<ChallengeParticipation> findByChallengeAndUser(Challenge challenge, User user);

    List<ChallengeParticipation> findByChallenge(Challenge challenge);

    List<ChallengeParticipation> findByUser(User user);
}