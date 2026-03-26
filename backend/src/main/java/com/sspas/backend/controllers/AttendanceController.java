package com.sspas.backend.controllers;

import java.util.List;
import java.util.Optional;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.sspas.backend.models.Attendance;
import com.sspas.backend.models.User;
import com.sspas.backend.payload.request.AttendanceRequest;
import com.sspas.backend.payload.response.MessageResponse;
import com.sspas.backend.repository.AttendanceRepository;
import com.sspas.backend.repository.UserRepository;
import com.sspas.backend.security.services.UserDetailsImpl;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {
    @Autowired
    AttendanceRepository attendanceRepository;

    @Autowired
    UserRepository userRepository;

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId()).orElseThrow(() -> new RuntimeException("Error: User is not found."));
    }

    @GetMapping
    public ResponseEntity<List<Attendance>> getAllAttendance() {
        User user = getCurrentUser();
        List<Attendance> attendanceList = attendanceRepository.findByUserId(user.getId());
        return ResponseEntity.ok(attendanceList);
    }

    @PostMapping
    public ResponseEntity<?> addOrUpdateAttendance(@Valid @RequestBody AttendanceRequest request) {
        User user = getCurrentUser();
        Optional<Attendance> existingRecord = attendanceRepository.findByUserIdAndSubject(user.getId(), request.getSubject());
        
        if (existingRecord.isPresent()) {
            Attendance record = existingRecord.get();
            record.setTotalClasses(request.getTotalClasses());
            record.setAttendedClasses(request.getAttendedClasses());
            return ResponseEntity.ok(attendanceRepository.save(record));
        } else {
            Attendance record = new Attendance(request.getSubject(), request.getTotalClasses(), request.getAttendedClasses(), user);
            return ResponseEntity.ok(attendanceRepository.save(record));
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAttendance(@PathVariable Long id) {
        User user = getCurrentUser();
        Optional<Attendance> record = attendanceRepository.findById(id);

        if (record.isPresent() && record.get().getUser().getId().equals(user.getId())) {
            attendanceRepository.deleteById(id);
            return ResponseEntity.ok(new MessageResponse("Attendance record deleted successfully."));
        } else {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Record not found or not authorized."));
        }
    }
}
