package webdev.sport_together.jpa;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import webdev.sport_together.model.Activity;
import webdev.sport_together.model.Comment;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByActivityOrderByCreatedAtDesc(Activity activity);
}
