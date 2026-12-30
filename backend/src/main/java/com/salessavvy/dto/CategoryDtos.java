package com.salessavvy.dto;

import com.salessavvy.entity.Category;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class CategoryDtos {

    private CategoryDtos() {}

    public record CategoryResponse(
            Long id,
            String name,
            String slug,
            String description,
            String imageUrl,
            boolean active,
            Instant createdAt
    ) {
        public static CategoryResponse from(Category c) {
            return new CategoryResponse(
                    c.getId(),
                    c.getName(),
                    c.getSlug(),
                    c.getDescription(),
                    c.getImageUrl(),
                    c.isActive(),
                    c.getCreatedAt()
            );
        }
    }

    public record CategoryRequest(
            @NotBlank @Size(min = 2, max = 100) String name,
            String slug,
            @Size(max = 500) String description,
            @Size(max = 500) String imageUrl,
            Boolean active
    ) {}
}
