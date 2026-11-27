package com.pathology.orders;

import com.pathology.testmaster.PathologyTest;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "lab_orders")
public class LabOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String orderNumber;

    @Column(nullable = false, length = 120)
    private String patientName;

    @Column(nullable = false, length = 30)
    private String phone;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_id", nullable = false)
    private PathologyTest test;

    @Column(nullable = false)
    private LocalDate orderDate;

    @Column(length = 160)
    private String resultValue;

    @Column(length = 1000)
    private String technicianNotes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status = OrderStatus.PENDING;

    protected LabOrder() {
    }

    public LabOrder(String orderNumber, String patientName, String phone, PathologyTest test, LocalDate orderDate) {
        this.orderNumber = orderNumber;
        this.patientName = patientName;
        this.phone = phone;
        this.test = test;
        this.orderDate = orderDate;
    }

    public void completeResult(String resultValue, String technicianNotes) {
        this.resultValue = resultValue;
        this.technicianNotes = technicianNotes;
        this.status = OrderStatus.COMPLETED;
    }

    public Long getId() { return id; }
    public String getOrderNumber() { return orderNumber; }
    public String getPatientName() { return patientName; }
    public String getPhone() { return phone; }
    public PathologyTest getTest() { return test; }
    public LocalDate getOrderDate() { return orderDate; }
    public String getResultValue() { return resultValue; }
    public String getTechnicianNotes() { return technicianNotes; }
    public OrderStatus getStatus() { return status; }
}
