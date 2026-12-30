package com.salessavvy.dto;

import com.salessavvy.entity.Cart;
import com.salessavvy.entity.CartItem;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {

    private CartDtos() {}

    public record AddToCartRequest(
            @NotNull Long productId,
            @Min(1) int quantity
    ) {}

    public record UpdateCartItemRequest(
            @Min(0) int quantity
    ) {}

    public record CartItemResponse(
            Long id,
            Long productId,
            String productName,
            String productSku,
            String imageUrl,
            BigDecimal unitPrice,
            int quantity,
            int availableStock,
            BigDecimal lineTotal
    ) {
        public static CartItemResponse from(CartItem item) {
            BigDecimal lineTotal = item.getProduct().getPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity()));
            String img = item.getProduct().getImageUrls().isEmpty()
                    ? null
                    : item.getProduct().getImageUrls().get(0);
            return new CartItemResponse(
                    item.getId(),
                    item.getProduct().getId(),
                    item.getProduct().getName(),
                    item.getProduct().getSku(),
                    img,
                    item.getProduct().getPrice(),
                    item.getQuantity(),
                    item.getProduct().getStockQuantity(),
                    lineTotal
            );
        }
    }

    public record CartResponse(
            Long cartId,
            List<CartItemResponse> items,
            int totalItems,
            BigDecimal subtotal
    ) {
        public static CartResponse from(Cart cart) {
            List<CartItemResponse> itemDtos = cart.getItems().stream()
                    .map(CartItemResponse::from)
                    .toList();
            int totalItems = itemDtos.stream().mapToInt(CartItemResponse::quantity).sum();
            BigDecimal subtotal = itemDtos.stream()
                    .map(CartItemResponse::lineTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            return new CartResponse(cart.getId(), itemDtos, totalItems, subtotal);
        }
    }
}
