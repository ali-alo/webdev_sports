package webdev.sport_together.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import webdev.sport_together.model.Challenge;

import java.util.List;

public interface ChallengeRepository extends JpaRepository<Challenge, Long> {
    List<Challenge> findAllByOrderByIdDesc();
}