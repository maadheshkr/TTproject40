package com.sspas.backend.payload.request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StudySessionRequest {
    @NotBlank
    private String subject;
    
    @NotNull
    private Integer durationMinutes;
    
    @NotNull
    private LocalDate date;
}
