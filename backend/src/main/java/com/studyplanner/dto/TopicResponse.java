package com.studyplanner.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TopicResponse {
    private Long id;
    private String name;
    private boolean completed;
    private Integer lastScore;
    private boolean weakArea;
}
