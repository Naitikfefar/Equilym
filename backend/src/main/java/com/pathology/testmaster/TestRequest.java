package com.pathology.testmaster;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record TestRequest(
        @NotBlank @Size(max = 30) String code,
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 80) String sampleType,
        @NotBlank @Size(max = 160) String normalRange,
        @NotNull @DecimalMin(value = "0.00") BigDecimal price) {
}
