package com.pathology.testmaster;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PathologyTestRepository extends JpaRepository<PathologyTest, Long> {
    List<PathologyTest> findByNameContainingIgnoreCaseOrderByNameAsc(String name);
    boolean existsByCodeIgnoreCase(String code);
}
