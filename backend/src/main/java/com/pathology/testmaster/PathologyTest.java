package com.pathology.testmaster;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "pathology_tests")
public class PathologyTest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 80)
    private String sampleType;

    @Column(nullable = false, length = 160)
    private String normalRange;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    protected PathologyTest() {
    }

    public PathologyTest(String code, String name, String sampleType, String normalRange, BigDecimal price) {
        this.code = code;
        this.name = name;
        this.sampleType = sampleType;
        this.normalRange = normalRange;
        this.price = price;
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public String getSampleType() { return sampleType; }
    public String getNormalRange() { return normalRange; }
    public BigDecimal getPrice() { return price; }
}
