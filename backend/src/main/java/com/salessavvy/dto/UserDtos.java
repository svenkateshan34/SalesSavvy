package com.salessavvy.dto;

import com.salessavvy.entity.Role;
import com.salessavvy.entity.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class UserDtos {

    private UserDtos() {}

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            String address,
            String city,
            String state,
            String postalCode,
            String country,
            Role role,
            boolean active,
            Instant createdAt
    ) {
        public static UserResponse from(User user) {
            return new UserResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getPhone(),
                    user.getAddress(),
                    user.getCity(),
                    user.getState(),
                    user.getPostalCode(),
                    user.getCountry(),
                    user.getRole(),
                    user.isActive(),
                    user.getCreatedAt()
            );
        }
    }

    public record AdminCreateUserRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotNull Role role,
            String phone,
            String address,
            String city,
            String state,
            String postalCode,
            String country,
            Boolean active
    ) {}

    public record AdminUpdateUserRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotNull Role role,
            String phone,
            String address,
            String city,
            String state,
            String postalCode,
            String country,
            Boolean active
    ) {}

    public record CustomerProfileUpdateRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            String phone,
            String address,
            String city,
            String state,
            String postalCode,
            String country
    ) {}
}
