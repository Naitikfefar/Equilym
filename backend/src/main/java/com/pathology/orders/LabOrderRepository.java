package com.pathology.orders;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LabOrderRepository extends JpaRepository<LabOrder, Long> {
    List<LabOrder> findByOrderDateOrderByIdDesc(LocalDate orderDate);
    boolean existsByOrderNumber(String orderNumber);
}
