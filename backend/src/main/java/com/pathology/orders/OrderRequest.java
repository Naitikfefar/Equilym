package com.pathology.orders;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record OrderRequest(
        @NotBlank @Size(max = 120) String patientName,
        @NotBlank @Pattern(regexp = "^[0-9+() -]{7,30}$", message = "Phone must contain 7-30 digits or phone symbols") String phone,
        @NotNull Long testId,
        @NotNull LocalDate orderDate) {
}
