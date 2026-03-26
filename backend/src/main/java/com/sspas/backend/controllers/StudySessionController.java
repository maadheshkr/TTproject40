package com.sspas.backend.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.sspas.backend.models.StudySession;
import com.sspas.backend.models.User;
import com.sspas.backend.payload.request.StudySessionRequest;
import com.sspas.backend.repository.StudySessionRepository;
import com.sspas.backend.repository.UserRepository;
import com.sspas.backend.security.services.UserDetailsImpl;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/study-sessions")
public class StudySessionController {
    @Autowired
    StudySessionRepository studySessionRepository;

    @Autowired
    UserRepository userRepository;

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId()).orElseThrow(() -> new RuntimeException("Error: User is not found."));
    }

    @GetMapping
    public ResponseEntity<List<StudySession>> getAllSessions() {
        User user = getCurrentUser();
        List<StudySession> sessions = studySessionRepository.findByUserId(user.getId());
        return ResponseEntity.ok(sessions);
    }

    @PostMapping
    public ResponseEntity<?> logSession(@Valid @RequestBody StudySessionRequest request) {
        User user = getCurrentUser();
        StudySession session = new StudySession(request.getSubject(), request.getDurationMinutes(), request.getDate(), user);
        return ResponseEntity.ok(studySessionRepository.save(session));
    }
}
