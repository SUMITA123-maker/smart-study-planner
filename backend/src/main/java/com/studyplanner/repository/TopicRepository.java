package com.studyplanner.repository;

import com.studyplanner.model.Topic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface TopicRepository extends JpaRepository<Topic, Long> {

    List<Topic> findBySubjectId(Long subjectId);

    List<Topic> findBySubjectIdAndCompletedFalse(Long subjectId);

    @Query("SELECT t FROM Topic t WHERE t.lastScore IS NOT NULL AND t.lastScore < 50")
    List<Topic> findAllWeakAreaTopics();

    @Query("SELECT t FROM Topic t WHERE t.subject.id = :subjectId AND t.lastScore IS NOT NULL AND t.lastScore < 50")
    List<Topic> findWeakAreasBySubject(Long subjectId);
}
