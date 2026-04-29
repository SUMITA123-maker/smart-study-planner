package com.studyplanner.service;

import com.studyplanner.dto.*;
import com.studyplanner.model.Subject;
import com.studyplanner.model.Topic;
import com.studyplanner.repository.SubjectRepository;
import com.studyplanner.repository.StudySessionRepository;
import com.studyplanner.repository.TopicRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AIService {

    // AI weight configuration (can be made configurable per user)
    private static final double DEADLINE_WEIGHT   = 0.60;
    private static final double DIFFICULTY_WEIGHT = 0.25;
    private static final double PROGRESS_WEIGHT   = 0.15;

    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;
    private final StudySessionRepository sessionRepository;
    private final SubjectService subjectService;

    /**
     * FEATURE 1 — Priority Ranking
     * Ranks subjects by: deadline urgency × difficulty × completion gap
     */
    public List<SubjectResponse> getPriorityRanking() {
        return subjectRepository.findAll().stream()
                .sorted(Comparator.comparingDouble(
                        (Subject s) -> s.computePriorityScore(DEADLINE_WEIGHT, DIFFICULTY_WEIGHT, PROGRESS_WEIGHT)
                ).reversed())
                .map(subjectService::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * FEATURE 2 — Weak Area Detection
     * Returns topics where lastScore < 50 or not yet attempted for urgent subjects
     */
    public List<TopicResponse> getWeakAreas() {
        return topicRepository.findAllWeakAreaTopics()
                .stream()
                .map(subjectService::toTopicResponse)
                .collect(Collectors.toList());
    }

    /**
     * FEATURE 3 — "What to study next" suggestion
     * Picks the highest-priority subject → its first incomplete topic
     * If that topic is a weak area, it gets boosted to the front
     */
    public String getNextToStudy() {
        List<Subject> ranked = subjectRepository.findAll().stream()
                .sorted(Comparator.comparingDouble(
                        (Subject s) -> s.computePriorityScore(DEADLINE_WEIGHT, DIFFICULTY_WEIGHT, PROGRESS_WEIGHT)
                ).reversed())
                .collect(Collectors.toList());

        for (Subject subject : ranked) {
            // Check weak area topics first
            List<Topic> weakTopics = topicRepository.findWeakAreasBySubject(subject.getId());
            if (!weakTopics.isEmpty()) {
                return String.format("Revise '%s' in %s — weak area (score < 50%%)",
                        weakTopics.get(0).getName(), subject.getName());
            }
            // Then first incomplete topic
            List<Topic> incomplete = topicRepository.findBySubjectIdAndCompletedFalse(subject.getId());
            if (!incomplete.isEmpty()) {
                return String.format("Start '%s' in %s — highest priority subject (deadline: %s)",
                        incomplete.get(0).getName(), subject.getName(), subject.getDeadline());
            }
        }
        return "All topics completed! Great job — consider revision sessions.";
    }

    /**
     * FEATURE 4 — AI Recommendations list
     * Returns human-readable messages for the frontend
     */
    public List<String> generateRecommendations() {
        List<String> recs = new ArrayList<>();
        List<Subject> subjects = subjectRepository.findAll();

        for (Subject s : subjects) {
            long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), s.getDeadline());
            int gap = 100 - s.getProgressPercent();

            if (daysLeft <= 3 && gap > 30) {
                recs.add(String.format("⚡ CRITICAL: %s exam in %d day(s)! Only %d%% complete — study immediately.",
                        s.getName(), daysLeft, s.getProgressPercent()));
            } else if (daysLeft <= 7 && gap > 50) {
                recs.add(String.format("⚠ %s deadline in %d days but only %d%% done — increase daily sessions.",
                        s.getName(), daysLeft, s.getProgressPercent()));
            } else if (s.getProgressPercent() >= 80) {
                recs.add(String.format("✅ %s is %d%% complete — well on track! Consider revision.",
                        s.getName(), s.getProgressPercent()));
            }

            // Weak area recs
            List<Topic> weakTopics = topicRepository.findWeakAreasBySubject(s.getId());
            if (!weakTopics.isEmpty()) {
                recs.add(String.format("💡 Weak area detected in %s: '%s' (score: %d%%) — schedule a re-study session.",
                        s.getName(), weakTopics.get(0).getName(), weakTopics.get(0).getLastScore()));
            }
        }

        // Missed sessions
        long missedCount = sessionRepository.findByMissedTrue().size();
        if (missedCount > 0) {
            recs.add(String.format("📅 %d missed session(s) detected — timetable has been auto-adjusted.", missedCount));
        }

        if (recs.isEmpty()) {
            recs.add("🎯 Your study plan looks balanced. Keep up the good work!");
        }

        return recs;
    }

    /**
     * FEATURE 5 — Timetable Adjustment for Missed Sessions
     * Redistributes missed sessions to future days
     */
    public List<StudySessionResponse> rescheduleMissedSessions() {
        var missed = sessionRepository.findUnrescheduledMissedSessions();
        List<StudySessionResponse> rescheduled = new ArrayList<>();

        for (var session : missed) {
            // Push to next available day (simple: +1 day from today)
            session.setDate(LocalDate.now().plusDays(1));
            session.setRescheduled(true);
            sessionRepository.save(session);
            rescheduled.add(toSessionResponse(session));
        }

        return rescheduled;
    }

    /**
     * Full AI recommendations response
     */
    public AIRecommendationResponse getFullAIAnalysis() {
        return AIRecommendationResponse.builder()
                .priorityRanking(getPriorityRanking())
                .weakAreas(getWeakAreas())
                .nextToStudy(getNextToStudy())
                .recommendations(generateRecommendations())
                .missedSessions(sessionRepository.findByMissedTrue()
                        .stream().map(this::toSessionResponse).collect(Collectors.toList()))
                .rescheduledSessions(rescheduleMissedSessions())
                .build();
    }

    private StudySessionResponse toSessionResponse(com.studyplanner.model.StudySession s) {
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
                .build();
    }
}
