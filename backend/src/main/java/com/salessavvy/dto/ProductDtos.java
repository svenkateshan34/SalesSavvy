package com.salessavvy.dto;

import com.salessavvy.entity.Product;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public final class ProductDtos {

    private ProductDtos() {}

    public record ProductResponse(
            Long id,
            String name,
            String sku,
            String description,
            BigDecimal price,
            int stockQuantity,
            boolean inStock,
            Long categoryId,
            String categoryName,
            String categorySlug,
            Set<String> tags,
            List<String> imageUrls,
            boolean active,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static ProductResponse from(Product p) {
            return new ProductResponse(
                    p.getId(),
                    p.getName(),
                    p.getSku(),
                    p.getDescription(),
                    p.getPrice(),
                    p.getStockQuantity(),
                    p.getStockQuantity() > 0 && p.isActive(),
                    p.getCategory() != null ? p.getCategory().getId() : null,
                    p.getCategory() != null ? p.getCategory().getName() : null,
                    p.getCategory() != null ? p.getCategory().getSlug() : null,
                    p.getTags(),
                    p.getImageUrls(),
                    p.isActive(),
                    p.getCreatedAt(),
                    p.getUpdatedAt()
            );
        }
    }

    public record ProductRequest(
            @NotBlank @Size(min = 2, max = 180) String name,
            @NotBlank @Size(min = 2, max = 64) String sku,
            String description,
            @NotNull @DecimalMin("0.01") BigDecimal price,
            @Min(0) int stockQuantity,
            Long categoryId,
            Set<String> tags,
            List<String> imageUrls,
            Boolean active
    ) {}
}
