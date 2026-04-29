package com.studyplanner.config;

import com.studyplanner.model.*;
import com.studyplanner.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;

    @Override
    public void run(String... args) {
        if (subjectRepository.count() > 0) return;

        // Seed Calculus
        Subject calculus = subjectRepository.save(Subject.builder()
                .name("Calculus").difficulty(Subject.Difficulty.HARD)
                .deadline(LocalDate.now().plusDays(14))
                .dailyStudyMinutes(60).progressPercent(72)
                .totalTopics(5).completedTopics(3).build());

        topicRepository.saveAll(List.of(
            Topic.builder().name("Limits & Continuity").completed(true).lastScore(85).subject(calculus).build(),
            Topic.builder().name("Derivatives").completed(true).lastScore(78).subject(calculus).build(),
            Topic.builder().name("Integrals").completed(true).lastScore(71).subject(calculus).build(),
            Topic.builder().name("Applications of Derivatives").completed(false).subject(calculus).build(),
            Topic.builder().name("Differential Equations").completed(false).subject(calculus).build()
        ));

        // Seed Chemistry (urgent — low progress)
        Subject chemistry = subjectRepository.save(Subject.builder()
                .name("Chemistry").difficulty(Subject.Difficulty.HARD)
                .deadline(LocalDate.now().plusDays(5))
                .dailyStudyMinutes(60).progressPercent(38)
                .totalTopics(6).completedTopics(2).build());

        topicRepository.saveAll(List.of(
            Topic.builder().name("Atomic Structure").completed(true).lastScore(80).subject(chemistry).build(),
            Topic.builder().name("Chemical Bonding").completed(true).lastScore(75).subject(chemistry).build(),
            Topic.builder().name("Electrochemistry").completed(false).lastScore(32).subject(chemistry).build(),
            Topic.builder().name("Thermodynamics").completed(false).subject(chemistry).build(),
            Topic.builder().name("Organic Chemistry").completed(false).subject(chemistry).build(),
            Topic.builder().name("Coordination Compounds").completed(false).subject(chemistry).build()
        ));

        // Seed Physics
        Subject physics = subjectRepository.save(Subject.builder()
                .name("Physics").difficulty(Subject.Difficulty.MEDIUM)
                .deadline(LocalDate.now().plusDays(20))
                .dailyStudyMinutes(45).progressPercent(68)
                .totalTopics(5).completedTopics(3).build());

        topicRepository.saveAll(List.of(
            Topic.builder().name("Mechanics").completed(true).lastScore(90).subject(physics).build(),
            Topic.builder().name("Wave Optics").completed(true).lastScore(82).subject(physics).build(),
            Topic.builder().name("Electrostatics").completed(true).lastScore(77).subject(physics).build(),
            Topic.builder().name("Thermodynamics").completed(false).lastScore(48).subject(physics).build(),
            Topic.builder().name("Modern Physics").completed(false).subject(physics).build()
        ));

        // Seed Computer Science
        Subject cs = subjectRepository.save(Subject.builder()
                .name("Computer Science").difficulty(Subject.Difficulty.HARD)
                .deadline(LocalDate.now().plusDays(15))
                .dailyStudyMinutes(50).progressPercent(55)
                .totalTopics(4).completedTopics(2).build());

        topicRepository.saveAll(List.of(
            Topic.builder().name("Data Structures").completed(true).lastScore(88).subject(cs).build(),
            Topic.builder().name("Sorting Algorithms").completed(true).lastScore(79).subject(cs).build(),
            Topic.builder().name("Trees & Graphs").completed(false).subject(cs).build(),
            Topic.builder().name("Dynamic Programming").completed(false).subject(cs).build()
        ));

        System.out.println("✅ Sample data seeded successfully");
    }
}
