package com.salessavvy.dto;

import com.salessavvy.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            String phone,
            String address,
            String city,
            String state,
            String postalCode,
            String country
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            long expiresInMs,
            UserDtos.UserResponse user,
            String message,
            boolean emailSent
    ) {
        public static AuthResponse of(String token, long expiresInMs, UserDtos.UserResponse user) {
            return new AuthResponse(token, "Bearer", expiresInMs, user, "Signed in successfully.", false);
        }

        public static AuthResponse registered(String token, long expiresInMs, UserDtos.UserResponse user, boolean emailSent) {
            String msg = emailSent
                    ? "Registration successful! A welcome email has been sent to " + user.email() + "."
                    : "Registration successful! Welcome to SalesSavvy, " + user.fullName() + ".";
            return new AuthResponse(token, "Bearer", expiresInMs, user, msg, emailSent);
        }
    }

    public record PasswordChangeRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}

    public record RoleCheck(Role role) {}
}
