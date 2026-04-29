package com.studyplanner.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class AIRecommendationResponse {
    private List<SubjectResponse> priorityRanking;
    private List<TopicResponse> weakAreas;
    private String nextToStudy;
    private List<String> recommendations;
    private List<StudySessionResponse> missedSessions;
    private List<StudySessionResponse> rescheduledSessions;
}
