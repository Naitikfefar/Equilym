package com.pathology.testmaster;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tests")
public class TestController {
    private final TestService service;

    public TestController(TestService service) {
        this.service = service;
    }

    @GetMapping
    public List<TestResponse> search(@RequestParam(required = false) String search) {
        return service.search(search);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TestResponse create(@Valid @RequestBody TestRequest request) {
        return service.create(request);
    }
}
