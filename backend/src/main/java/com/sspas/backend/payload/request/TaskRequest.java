package com.sspas.backend.payload.request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskRequest {
    @NotBlank
    private String title;
    private String description;
    private LocalDate dueDate;
    private boolean completed;
}
