package com.studyplanner.service;

import com.studyplanner.dto.*;
import com.studyplanner.model.Subject;
import com.studyplanner.model.Topic;
import com.studyplanner.repository.SubjectRepository;
import com.studyplanner.repository.TopicRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;

    @Transactional
    public SubjectResponse createSubject(SubjectRequest request) {
        Subject subject = Subject.builder()
                .name(request.getName())
                .difficulty(request.getDifficulty())
                .deadline(request.getDeadline())
                .dailyStudyMinutes(request.getDailyStudyMinutes())
                .build();

        subject = subjectRepository.save(subject);

        // Add topics if provided
        if (request.getTopicNames() != null && !request.getTopicNames().isEmpty()) {
            Subject finalSubject = subject;
            List<Topic> topics = request.getTopicNames().stream()
                    .map(name -> Topic.builder()
                            .name(name)
                            .subject(finalSubject)
                            .completed(false)
                            .build())
                    .collect(Collectors.toList());
            topicRepository.saveAll(topics);
            subject.setTotalTopics(topics.size());
            subject = subjectRepository.save(subject);
        }

        return toResponse(subject);
    }

    public List<SubjectResponse> getAllSubjects() {
        return subjectRepository.findAllByOrderByDeadlineAsc()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public SubjectResponse getSubjectById(Long id) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subject not found: " + id));
        return toResponse(subject);
    }

    @Transactional
    public SubjectResponse updateProgress(Long subjectId, int progressPercent) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        subject.setProgressPercent(Math.min(100, Math.max(0, progressPercent)));
        return toResponse(subjectRepository.save(subject));
    }

    @Transactional
    public void deleteSubject(Long id) {
        subjectRepository.deleteById(id);
    }

    @Transactional
    public TopicResponse markTopicCompleted(Long topicId, Integer score) {
        Topic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new RuntimeException("Topic not found"));
        topic.setCompleted(true);
        if (score != null) topic.setLastScore(score);
        topic = topicRepository.save(topic);

        // Recalculate subject progress
        Subject subject = topic.getSubject();
        List<Topic> allTopics = topicRepository.findBySubjectId(subject.getId());
        long completed = allTopics.stream().filter(Topic::isCompleted).count();
        subject.setCompletedTopics((int) completed);
        if (subject.getTotalTopics() > 0) {
            subject.setProgressPercent((int) ((completed * 100) / subject.getTotalTopics()));
        }
        subjectRepository.save(subject);

        return toTopicResponse(topic);
    }

    public SubjectResponse toResponse(Subject s) {
        long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), s.getDeadline());
        double score = s.computePriorityScore(0.6, 0.25, 0.15);
        String urgency = daysLeft <= 3 ? "CRITICAL" : daysLeft <= 7 ? "HIGH" : daysLeft <= 14 ? "MEDIUM" : "LOW";

        List<TopicResponse> topics = topicRepository.findBySubjectId(s.getId())
                .stream().map(this::toTopicResponse).collect(Collectors.toList());

        return SubjectResponse.builder()
                .id(s.getId())
                .name(s.getName())
                .difficulty(s.getDifficulty())
                .deadline(s.getDeadline())
                .dailyStudyMinutes(s.getDailyStudyMinutes())
                .progressPercent(s.getProgressPercent())
                .totalTopics(s.getTotalTopics())
                .completedTopics(s.getCompletedTopics())
                .daysUntilDeadline(daysLeft)
                .priorityScore(Math.round(score * 10.0) / 10.0)
                .urgencyLevel(urgency)
                .topics(topics)
                .build();
    }

    public TopicResponse toTopicResponse(Topic t) {
        return TopicResponse.builder()
                .id(t.getId())
                .name(t.getName())
                .completed(t.isCompleted())
                .lastScore(t.getLastScore())
                .weakArea(t.isWeakArea())
                .build();
    }
}
