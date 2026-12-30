package com.salessavvy.controller;

import com.salessavvy.dto.AuthDtos;
import com.salessavvy.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/admin/login")
    public AuthDtos.AuthResponse adminLogin(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.loginAdmin(request);
    }

    @PostMapping("/customer/login")
    public AuthDtos.AuthResponse customerLogin(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.loginCustomer(request);
    }

    @PostMapping("/customer/register")
    public ResponseEntity<AuthDtos.AuthResponse> customerRegister(@Valid @RequestBody AuthDtos.RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerCustomer(request));
    }
}
