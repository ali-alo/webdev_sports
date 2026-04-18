package webdev.sport_together.jpa;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import webdev.sport_together.model.Activity;
import webdev.sport_together.model.Reaction;
import webdev.sport_together.model.User;

@Repository
public interface ReactionRepository extends JpaRepository<Reaction, Long> {
    List<Reaction> findByActivityOrderByCreatedAtDesc(Activity activity);

    Optional<Reaction> findByUserAndActivityAndReactionType(User user, Activity activity, String reactionType);
}
