package com.studyplanner.controller;

import com.studyplanner.dto.ChatRequest;
import com.studyplanner.dto.ChatResponse;
import com.studyplanner.service.DoubtSolverService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doubt-solver")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class DoubtSolverController {

    private final DoubtSolverService doubtSolverService;

    @PostMapping("/ask")
    public ResponseEntity<ChatResponse> ask(@RequestBody ChatRequest request) {
        if (request.getQuestion() == null || request.getQuestion().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ChatResponse.builder().answer("Please provide a question.").build());
        }
        String answer = doubtSolverService.answerQuestion(request.getQuestion());
        return ResponseEntity.ok(ChatResponse.builder().answer(answer).build());
    }
}
