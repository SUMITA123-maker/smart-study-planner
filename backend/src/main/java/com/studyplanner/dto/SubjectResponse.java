package com.studyplanner.dto;

import com.studyplanner.model.Subject.Difficulty;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class SubjectResponse {
    private Long id;
    private String name;
    private Difficulty difficulty;
    private LocalDate deadline;
    private int dailyStudyMinutes;
    private int progressPercent;
    private int totalTopics;
    private int completedTopics;
    private long daysUntilDeadline;
    private double priorityScore;
    private List<TopicResponse> topics;
    private String urgencyLevel; // LOW, MEDIUM, HIGH, CRITICAL
}
