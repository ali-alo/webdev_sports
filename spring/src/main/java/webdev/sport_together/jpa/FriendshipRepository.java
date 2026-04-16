package webdev.sport_together.jpa;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import webdev.sport_together.model.Friendship;
import webdev.sport_together.model.User;

@Repository
public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    @Query("""
            SELECT f FROM Friendship f
            WHERE (f.sender.id = :firstUserId AND f.receiver.id = :secondUserId)
               OR (f.sender.id = :secondUserId AND f.receiver.id = :firstUserId)
            """)
    Optional<Friendship> findBetweenUsers(@Param("firstUserId") Long firstUserId,
            @Param("secondUserId") Long secondUserId);

    List<Friendship> findByReceiverAndStatusOrderByIdDesc(User receiver, String status);

    List<Friendship> findBySenderAndStatusOrderByIdDesc(User sender, String status);

    @Query("""
            SELECT f FROM Friendship f
            WHERE (f.sender.id = :userId OR f.receiver.id = :userId)
              AND f.status = :status
            ORDER BY f.id DESC
            """)
    List<Friendship> findByUserIdAndStatus(@Param("userId") Long userId,
            @Param("status") String status);
}
