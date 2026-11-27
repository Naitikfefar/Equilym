package com.pathology.testmaster;

import java.math.BigDecimal;

public record TestResponse(Long id, String code, String name, String sampleType, String normalRange, BigDecimal price) {
    public static TestResponse from(PathologyTest test) {
        return new TestResponse(test.getId(), test.getCode(), test.getName(), test.getSampleType(),
                test.getNormalRange(), test.getPrice());
    }
}
