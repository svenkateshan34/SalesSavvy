package com.salessavvy.controller;

import com.salessavvy.dto.UserDtos;
import com.salessavvy.entity.Role;
import com.salessavvy.security.UserPrincipal;
import com.salessavvy.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserDtos.UserResponse> listUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) String query) {
        return userService.searchUsers(role, active, query);
    }

    @PostMapping
    public ResponseEntity<UserDtos.UserResponse> createUser(@Valid @RequestBody UserDtos.AdminCreateUserRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createUser(request));
    }

    @PutMapping("/{id}")
    public UserDtos.UserResponse updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UserDtos.AdminUpdateUserRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return userService.updateUser(id, request, principal.getId());
    }

    @PatchMapping("/{id}/status")
    public UserDtos.UserResponse toggleStatus(
            @PathVariable Long id,
            @RequestParam boolean active,
            @AuthenticationPrincipal UserPrincipal principal) {
        return userService.setActive(id, active, principal.getId());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        userService.deleteUser(id, principal.getId());
        return ResponseEntity.noContent().build();
    }
}
