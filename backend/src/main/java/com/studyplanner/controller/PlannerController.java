package com.studyplanner.controller;

import com.studyplanner.dto.*;
import com.studyplanner.model.StudySession;
import com.studyplanner.service.PlannerService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/planner")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PlannerController {

    private final PlannerService plannerService;

    @GetMapping("/today")
    public ResponseEntity<DailyPlanResponse> getTodaysPlan() {
        return ResponseEntity.ok(plannerService.getTodaysPlan());
    }

    @PostMapping("/generate")
    public ResponseEntity<DailyPlanResponse> generatePlan(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate planDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(plannerService.generateDailyPlan(planDate));
    }

    @PutMapping("/sessions/{sessionId}/status")
    public ResponseEntity<StudySessionResponse> updateSessionStatus(
            @PathVariable Long sessionId,
            @RequestParam StudySession.SessionStatus status) {
        return ResponseEntity.ok(plannerService.updateSessionStatus(sessionId, status));
    }
}
