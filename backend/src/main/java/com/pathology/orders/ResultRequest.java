package com.pathology.orders;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResultRequest(
        @NotBlank @Size(max = 160) String resultValue,
        @Size(max = 1000) String technicianNotes) {
}
