package com.salessavvy.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class TestController {

    @GetMapping("/")
    public Map<String, Object> root() {
        return Map.of(
                "service", "SalesSavvy Backend API",
                "status", "UP",
                "message", "SalesSavvy Backend Running Successfully!",
                "endpoints", Map.of(
                        "test", "/api/test",
                        "health", "/api/health",
                        "catalog", "/api/catalog/products",
                        "frontend", "http://localhost:5173"
                )
        );
    }

    @GetMapping("/api/test")
    public String test() {
        return "SalesSavvy Backend Running Successfully!";
    }
}
