package webdev.sport_together.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import webdev.sport_together.model.Badge;
import webdev.sport_together.model.User;
import webdev.sport_together.model.UserBadge;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserBadgeRepository extends JpaRepository<UserBadge, Long> {
    List<UserBadge> findByUserOrderByUnlockedAtDesc(User user);
    Optional<UserBadge> findByUserAndBadge(User user, Badge badge);
}