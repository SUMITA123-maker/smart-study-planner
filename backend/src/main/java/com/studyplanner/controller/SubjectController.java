package com.studyplanner.controller;

import com.studyplanner.dto.*;
import com.studyplanner.service.SubjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class SubjectController {

    private final SubjectService subjectService;

    @GetMapping
    public ResponseEntity<List<SubjectResponse>> getAllSubjects() {
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SubjectResponse> getSubjectById(@PathVariable Long id) {
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping
    public ResponseEntity<SubjectResponse> createSubject(@Valid @RequestBody SubjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subjectService.createSubject(request));
    }

    @PutMapping("/{id}/progress")
    public ResponseEntity<SubjectResponse> updateProgress(
            @PathVariable Long id,
            @RequestParam int progressPercent) {
        return ResponseEntity.ok(subjectService.updateProgress(id, progressPercent));
    }

    @PutMapping("/topics/{topicId}/complete")
    public ResponseEntity<TopicResponse> markTopicCompleted(
            @PathVariable Long topicId,
            @RequestParam(required = false) Integer score) {
        return ResponseEntity.ok(subjectService.markTopicCompleted(topicId, score));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        return ResponseEntity.noContent().build();
    }
}
