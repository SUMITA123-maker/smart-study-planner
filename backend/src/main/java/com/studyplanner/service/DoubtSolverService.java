package com.studyplanner.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studyplanner.model.Subject;
import com.studyplanner.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoubtSolverService {

    private final SubjectRepository subjectRepository;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

     private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=";

    private static final String SYSTEM_PROMPT_TEMPLATE = """
            You are StudyFlow Bot, an academic assistant embedded in the StudyFlow Smart Study Planner.

            STRICT RULE: You may ONLY answer questions that are directly related to the subjects
            and topics listed below. If the user's question falls outside these subjects, politely
            decline and remind them which subjects you can help with.

            The student's current subjects and topics are:
            %s

            Guidelines:
            - Give clear, concise educational explanations tailored to a student.
            - If a topic is marked as a weak area (score < 50%%), proactively offer extra tips.
            - Always stay focused on the student's curriculum.
            - Keep responses under 300 words unless a detailed explanation is truly needed.
            - If the question is off-topic, list the available subjects you can help with.
            """;

    public String answerQuestion(String question) {
        String subjectContext = buildSubjectContext();
        String fullPrompt = String.format(SYSTEM_PROMPT_TEMPLATE, subjectContext)
                + "\n\nStudent question: " + question;

        String requestBody = """
                {
                  "contents": [{ "parts": [{ "text": %s }] }],
                  "generationConfig": { "temperature": 0.7, "maxOutputTokens": 600 }
                }
                """.formatted(toJsonString(fullPrompt));

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GEMINI_URL + geminiApiKey))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response =
                    client.send(request, HttpResponse.BodyHandlers.ofString());

            return parseGeminiResponse(response.body());

        } catch (Exception e) {
            return "Error contacting AI service: " + e.getMessage();
        }
    }

    private String parseGeminiResponse(String responseBody) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(responseBody);

            if (root.has("error")) {
                return "Gemini API error: " + root.path("error").path("message").asText();
            }

            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text")
                    .asText("Sorry, I could not generate a response. Please try again.");
        } catch (Exception e) {
            return "Failed to parse AI response: " + e.getMessage();
        }
    }

    private String toJsonString(String text) {
        try {
            return new ObjectMapper().writeValueAsString(text);
        } catch (Exception e) {
            return "\"" + text.replace("\"", "\\\"") + "\"";
        }
    }

    private String buildSubjectContext() {
        List<Subject> subjects = subjectRepository.findAll();

        if (subjects.isEmpty()) {
            return "No subjects have been added to the study planner yet.";
        }

        return subjects.stream().map(subject -> {
            String topicList = subject.getTopics().stream()
                    .map(topic -> {
                        String status = topic.isCompleted() ? "✓ completed" : "○ pending";
                        String score  = topic.getLastScore() != null
                                ? ", score: " + topic.getLastScore() + "%" : "";
                        return "    - " + topic.getName() + " [" + status + score + "]";
                    })
                    .collect(Collectors.joining("\n"));

            return String.format(
                    "Subject: %s (Difficulty: %s, Deadline: %s, Progress: %d%%)\n%s",
                    subject.getName(), subject.getDifficulty(),
                    subject.getDeadline(), subject.getProgressPercent(),
                    topicList.isEmpty() ? "    (no topics added yet)" : topicList
            );
        }).collect(Collectors.joining("\n\n"));
    }
}