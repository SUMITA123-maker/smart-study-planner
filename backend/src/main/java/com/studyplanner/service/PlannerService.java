package com.studyplanner.service;

import com.studyplanner.dto.*;
import com.studyplanner.model.*;
import com.studyplanner.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlannerService {

    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;
    private final StudySessionRepository sessionRepository;
    private final AIService aiService;
    private final SubjectService subjectService;

    private static final LocalTime STUDY_START = LocalTime.of(7, 0);
    private static final int BREAK_MINUTES = 15;

    /**
     * Generates a daily study plan for a given date.
     * Slots are filled in priority order (AI ranking).
     * Weak-area topics are inserted first in each subject's block.
     */
    @Transactional
    public DailyPlanResponse generateDailyPlan(LocalDate date) {
        // Delete existing plan for the date
        sessionRepository.findByDate(date).forEach(sessionRepository::delete);

        // Get AI priority-ranked subjects
        List<Subject> rankedSubjects = subjectRepository.findAll().stream()
                .sorted(Comparator.comparingDouble(
                        (Subject s) -> s.computePriorityScore(0.6, 0.25, 0.15)
                ).reversed())
                .collect(Collectors.toList());

        List<StudySession> sessions = new ArrayList<>();
        LocalTime currentTime = STUDY_START;
        int totalMinutes = 0;

        for (Subject subject : rankedSubjects) {
            // Pick topic: weak areas first, then first incomplete
            Topic topic = pickNextTopic(subject);
            if (topic == null) continue;

            StudySession session = StudySession.builder()
                    .subject(subject)
                    .topic(topic)
                    .date(date)
                    .startTime(currentTime)
                    .durationMinutes(subject.getDailyStudyMinutes())
                    .status(StudySession.SessionStatus.PENDING)
                    .build();

            sessions.add(sessionRepository.save(session));
            totalMinutes += subject.getDailyStudyMinutes();
            currentTime = currentTime.plusMinutes(subject.getDailyStudyMinutes() + BREAK_MINUTES);
        }

        List<StudySessionResponse> sessionResponses = sessions.stream()
                .map(this::toSessionResponse)
                .collect(Collectors.toList());

        return DailyPlanResponse.builder()
                .planDate(date)
                .sessions(sessionResponses)
                .totalMinutesPlanned(totalMinutes)
                .aiRecommendations(aiService.generateRecommendations())
                .priorityOrder(aiService.getPriorityRanking())
                .build();
    }

    public DailyPlanResponse getTodaysPlan() {
        LocalDate today = LocalDate.now();
        List<StudySession> sessions = sessionRepository.findByDate(today);

        if (sessions.isEmpty()) {
            return generateDailyPlan(today);
        }

        return DailyPlanResponse.builder()
                .planDate(today)
                .sessions(sessions.stream().map(this::toSessionResponse).collect(Collectors.toList()))
                .totalMinutesPlanned(sessions.stream().mapToInt(StudySession::getDurationMinutes).sum())
                .aiRecommendations(aiService.generateRecommendations())
                .priorityOrder(aiService.getPriorityRanking())
                .build();
    }

    @Transactional
    public StudySessionResponse updateSessionStatus(Long sessionId, StudySession.SessionStatus status) {
        StudySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        session.setStatus(status);
        if (status == StudySession.SessionStatus.MISSED) {
            session.setMissed(true);
            // Auto-reschedule
            aiService.rescheduleMissedSessions();
        }
        return toSessionResponse(sessionRepository.save(session));
    }

    private Topic pickNextTopic(Subject subject) {
        // Weak areas first
        List<Topic> weakTopics = topicRepository.findWeakAreasBySubject(subject.getId());
        if (!weakTopics.isEmpty()) return weakTopics.get(0);

        // Then first incomplete
        List<Topic> incomplete = topicRepository.findBySubjectIdAndCompletedFalse(subject.getId());
        if (!incomplete.isEmpty()) return incomplete.get(0);

        return null;
    }

    private StudySessionResponse toSessionResponse(StudySession s) {
        return StudySessionResponse.builder()
                .id(s.getId())
                .subjectId(s.getSubject() != null ? s.getSubject().getId() : null)
                .subjectName(s.getSubject() != null ? s.getSubject().getName() : "")
                .topicId(s.getTopic() != null ? s.getTopic().getId() : null)
                .topicName(s.getTopic() != null ? s.getTopic().getName() : "")
                .date(s.getDate())
                .startTime(s.getStartTime())
                .durationMinutes(s.getDurationMinutes())
                .status(s.getStatus())
                .missed(s.isMissed())
                .rescheduled(s.isRescheduled())
                .difficulty(s.getSubject() != null ? s.getSubject().getDifficulty().name() : "")
                .build();
    }
}
