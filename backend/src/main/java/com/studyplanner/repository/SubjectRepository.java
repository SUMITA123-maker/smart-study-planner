package com.studyplanner.repository;

import com.studyplanner.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;

public interface SubjectRepository extends JpaRepository<Subject, Long> {

    List<Subject> findAllByOrderByDeadlineAsc();

    @Query("SELECT s FROM Subject s WHERE s.deadline <= :date")
    List<Subject> findSubjectsDueBy(LocalDate date);

    @Query("SELECT s FROM Subject s WHERE s.progressPercent < 50 ORDER BY s.deadline ASC")
    List<Subject> findWeakSubjects();
}
