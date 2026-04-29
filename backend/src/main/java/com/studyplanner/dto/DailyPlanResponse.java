package com.studyplanner.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class DailyPlanResponse {
    private LocalDate planDate;
    private List<StudySessionResponse> sessions;
    private int totalMinutesPlanned;
    private List<String> aiRecommendations;
    private List<SubjectResponse> priorityOrder;
}
