package webdev.sport_together.jpa;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import webdev.sport_together.model.Activity;
import webdev.sport_together.model.User;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {
    List<Activity> findByUserOrderByActivityDateDesc(User user);

    long countByUser(User user);

    List<Activity> findAllByUser(User user);
}