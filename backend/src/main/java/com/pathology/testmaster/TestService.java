package com.pathology.testmaster;

import com.pathology.common.ConflictException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TestService {
    private final PathologyTestRepository repository;

    public TestService(PathologyTestRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TestResponse> search(String search) {
        List<PathologyTest> tests = search == null || search.isBlank()
                ? repository.findAll()
                : repository.findByNameContainingIgnoreCaseOrderByNameAsc(search.trim());
        return tests.stream().map(TestResponse::from).toList();
    }

    @Transactional
    public TestResponse create(TestRequest request) {
        String code = request.code().trim();
        if (repository.existsByCodeIgnoreCase(code)) {
            throw new ConflictException("A test with code " + code + " already exists.");
        }
        PathologyTest test = new PathologyTest(code, request.name().trim(), request.sampleType().trim(),
                request.normalRange().trim(), request.price());
        return TestResponse.from(repository.save(test));
    }
}
