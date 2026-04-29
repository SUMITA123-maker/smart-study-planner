package com.studyplanner.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "subjects")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Subject {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Subject name is required")
    private String name;

    @Enumerated(EnumType.STRING)
    @NotNull
    private Difficulty difficulty;

    @NotNull(message = "Deadline is required")
    private LocalDate deadline;

    @Column(nullable = false)
    private int dailyStudyMinutes = 60;

    @Column(nullable = false)
    private int progressPercent = 0;

    @Column(nullable = false)
    private int totalTopics = 0;

    @Column(nullable = false)
    private int completedTopics = 0;

    @OneToMany(mappedBy = "subject", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Topic> topics = new ArrayList<>();

    public enum Difficulty { EASY, MEDIUM, HARD }

    public double computePriorityScore(double deadlineWeight, double difficultyWeight, double progressWeight) {
        long daysLeft = java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), deadline);
        double urgency = daysLeft <= 0 ? 10.0 : Math.max(0, 10.0 - (daysLeft / 3.0));
        double diffScore = switch (difficulty) {
            case EASY -> 3.0;
            case MEDIUM -> 6.0;
            case HARD -> 10.0;
        };
        double gap = 100.0 - progressPercent;
        return (deadlineWeight * urgency) + (difficultyWeight * diffScore) + (progressWeight * (gap / 10.0));
    }
}
