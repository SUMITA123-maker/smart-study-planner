package com.studyplanner.dto;

import com.studyplanner.model.Subject.Difficulty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class SubjectRequest {
    @NotBlank(message = "Name is required")
    private String name;

    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;

    @NotNull(message = "Deadline is required")
    private LocalDate deadline;

    private int dailyStudyMinutes = 60;

    private List<String> topicNames;
}
