package com.studyplanner.repository;

import com.studyplanner.model.StudySession;
import com.studyplanner.model.StudySession.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;

public interface StudySessionRepository extends JpaRepository<StudySession, Long> {

    List<StudySession> findByDate(LocalDate date);

    List<StudySession> findByDateAndStatus(LocalDate date, SessionStatus status);

    List<StudySession> findByMissedTrue();

    List<StudySession> findBySubjectIdAndDate(Long subjectId, LocalDate date);

    @Query("SELECT s FROM StudySession s WHERE s.missed = true AND s.rescheduled = false")
    List<StudySession> findUnrescheduledMissedSessions();

    @Query("SELECT COALESCE(SUM(s.durationMinutes), 0) FROM StudySession s WHERE s.date = :date AND s.status = 'COMPLETED'")
    int getTotalCompletedMinutesForDate(LocalDate date);
}
