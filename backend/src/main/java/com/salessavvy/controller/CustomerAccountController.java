package com.salessavvy.controller;

import com.salessavvy.dto.AuthDtos;
import com.salessavvy.dto.UserDtos;
import com.salessavvy.security.UserPrincipal;
import com.salessavvy.service.AuthService;
import com.salessavvy.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/customer")
public class CustomerAccountController {

    private final UserService userService;
    private final AuthService authService;

    public CustomerAccountController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    @GetMapping("/profile")
    public UserDtos.UserResponse getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return userService.getUser(principal.getId());
    }

    @PutMapping("/profile")
    public UserDtos.UserResponse updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UserDtos.CustomerProfileUpdateRequest request) {
        return userService.updateCustomerProfile(principal.getId(), request);
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AuthDtos.PasswordChangeRequest request) {
        authService.changePassword(principal.getId(), request);
        return Map.of("message", "Password updated successfully.");
    }
}
