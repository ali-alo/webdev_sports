package webdev.sport_together.jpa;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import webdev.sport_together.model.Activity;
import webdev.sport_together.model.User;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {
    List<Activity> findByUserOrderByActivityDateDesc(User user);

    List<Activity> findByUser(User user);

    List<Activity> findByUserInOrderByActivityDateDesc(List<User> users);

    List<Activity> findByUserAndSportTypeAndActivityDateBetween(User user,
            String sportType,
            LocalDateTime startDate,
            LocalDateTime endDate);
}