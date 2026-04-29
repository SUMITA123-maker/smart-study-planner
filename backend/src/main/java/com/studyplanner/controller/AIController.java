package com.studyplanner.controller;

import com.studyplanner.dto.*;
import com.studyplanner.service.AIService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AIController {

    private final AIService aiService;

    @GetMapping("/analysis")
    public ResponseEntity<AIRecommendationResponse> getFullAnalysis() {
        return ResponseEntity.ok(aiService.getFullAIAnalysis());
    }

    @GetMapping("/priority")
    public ResponseEntity<List<SubjectResponse>> getPriorityRanking() {
        return ResponseEntity.ok(aiService.getPriorityRanking());
    }

    @GetMapping("/weak-areas")
    public ResponseEntity<List<TopicResponse>> getWeakAreas() {
        return ResponseEntity.ok(aiService.getWeakAreas());
    }

    @GetMapping("/next")
    public ResponseEntity<String> getNextToStudy() {
        return ResponseEntity.ok(aiService.getNextToStudy());
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<String>> getRecommendations() {
        return ResponseEntity.ok(aiService.generateRecommendations());
    }

    @PostMapping("/reschedule-missed")
    public ResponseEntity<List<StudySessionResponse>> rescheduleMissed() {
        return ResponseEntity.ok(aiService.rescheduleMissedSessions());
    }
}
