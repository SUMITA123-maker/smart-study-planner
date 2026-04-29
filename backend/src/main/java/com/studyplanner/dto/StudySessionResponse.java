package com.studyplanner.dto;

import com.studyplanner.model.StudySession.SessionStatus;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
public class StudySessionResponse {
    private Long id;
    private Long subjectId;
    private String subjectName;
    private Long topicId;
    private String topicName;
    private LocalDate date;
    private LocalTime startTime;
    private int durationMinutes;
    private SessionStatus status;
    private boolean missed;
    private boolean rescheduled;
    private String difficulty;
}
