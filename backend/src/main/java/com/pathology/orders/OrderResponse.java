package com.pathology.orders;

import java.time.LocalDate;

public record OrderResponse(
        Long id,
        String orderNumber,
        String patientName,
        String phone,
        Long testId,
        String testName,
        String testCode,
        LocalDate orderDate,
        OrderStatus status,
        String resultValue,
        String technicianNotes) {
    public static OrderResponse from(LabOrder order) {
        return new OrderResponse(order.getId(), order.getOrderNumber(), order.getPatientName(), order.getPhone(),
                order.getTest().getId(), order.getTest().getName(), order.getTest().getCode(), order.getOrderDate(),
                order.getStatus(), order.getResultValue(), order.getTechnicianNotes());
    }
}
