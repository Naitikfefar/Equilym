package com.pathology.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.pathology.testmaster.PathologyTest;
import com.pathology.testmaster.PathologyTestRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock
    private LabOrderRepository orderRepository;

    @Mock
    private PathologyTestRepository testRepository;

    private OrderService service;

    @BeforeEach
    void setUp() {
        service = new OrderService(orderRepository, testRepository);
    }

    @Test
    void createsOrderWithUniqueDatedOrderNumber() {
        PathologyTest pathologyTest = new PathologyTest("CBC", "Complete Blood Count", "Whole blood",
                "4.0 - 11.0", new BigDecimal("25.00"));
        LocalDate date = LocalDate.of(2026, 11, 27);
        when(testRepository.findById(7L)).thenReturn(Optional.of(pathologyTest));
        when(orderRepository.existsByOrderNumber(any())).thenReturn(false);
        when(orderRepository.save(any(LabOrder.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = service.create(new OrderRequest("Asha Rao", "9876543210", 7L, date));

        assertTrue(response.orderNumber().matches("LAB-20261127-[A-F0-9]{8}"));
        assertEquals("Asha Rao", response.patientName());
        assertEquals(OrderStatus.PENDING, response.status());
        verify(orderRepository).save(any(LabOrder.class));
    }

    @Test
    void enteringResultCompletesOrderAndKeepsResultDetails() {
        PathologyTest pathologyTest = new PathologyTest("CBC", "Complete Blood Count", "Whole blood",
                "4.0 - 11.0", new BigDecimal("25.00"));
        LabOrder order = new LabOrder("LAB-20261127-ABC12345", "Asha Rao", "9876543210", pathologyTest,
                LocalDate.of(2026, 11, 27));
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        OrderResponse response = service.enterResult(1L, new ResultRequest("7.2", "Within expected range"));

        assertEquals(OrderStatus.COMPLETED, response.status());
        assertEquals("7.2", response.resultValue());
        assertEquals("Within expected range", response.technicianNotes());
    }
}
