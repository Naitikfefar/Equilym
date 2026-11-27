package com.pathology.orders;

import com.pathology.common.NotFoundException;
import com.pathology.testmaster.PathologyTest;
import com.pathology.testmaster.PathologyTestRepository;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final LabOrderRepository orderRepository;
    private final PathologyTestRepository testRepository;

    public OrderService(LabOrderRepository orderRepository, PathologyTestRepository testRepository) {
        this.orderRepository = orderRepository;
        this.testRepository = testRepository;
    }

    @Transactional
    public OrderResponse create(OrderRequest request) {
        PathologyTest test = testRepository.findById(request.testId())
                .orElseThrow(() -> new NotFoundException("Pathology test not found."));
        LocalDate orderDate = request.orderDate();
        String orderNumber = generateOrderNumber(orderDate);
        LabOrder order = new LabOrder(orderNumber, request.patientName().trim(), request.phone().trim(), test, orderDate);
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> today() {
        return orderRepository.findByOrderDateOrderByIdDesc(LocalDate.now()).stream()
                .map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse get(Long id) {
        return OrderResponse.from(findOrder(id));
    }

    @Transactional
    public OrderResponse enterResult(Long id, ResultRequest request) {
        LabOrder order = findOrder(id);
        order.completeResult(request.resultValue().trim(),
                request.technicianNotes() == null ? "" : request.technicianNotes().trim());
        return OrderResponse.from(orderRepository.save(order));
    }

    private LabOrder findOrder(Long id) {
        return orderRepository.findById(id).orElseThrow(() -> new NotFoundException("Lab order not found."));
    }

    private String generateOrderNumber(LocalDate date) {
        String candidate;
        do {
            candidate = "LAB-" + DATE_FORMAT.format(date) + "-"
                    + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        } while (orderRepository.existsByOrderNumber(candidate));
        return candidate;
    }
}
