package com.sspas.backend.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AttendanceRequest {
    @NotBlank
    private String subject;
    
    @NotNull
    private Integer totalClasses;
    
    @NotNull
    private Integer attendedClasses;
}
