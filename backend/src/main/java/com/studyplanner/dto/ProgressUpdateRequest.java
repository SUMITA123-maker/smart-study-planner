package com.studyplanner.dto;

import lombok.Data;

@Data
public class ProgressUpdateRequest {
    private Long subjectId;
    private Long topicId;
    private boolean completed;
    private Integer score;         // optional quiz score 0-100
    private SessionStatus sessionStatus;

    public enum SessionStatus { COMPLETED, MISSED }
}
