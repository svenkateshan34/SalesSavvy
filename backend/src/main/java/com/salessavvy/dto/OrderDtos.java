package com.salessavvy.dto;

import com.salessavvy.entity.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {}

    public record CreateOrderRequest(
            @NotNull ShippingMethod shippingMethod,
            @NotBlank String shippingName,
            @NotBlank String shippingAddress,
            @NotBlank String shippingPhone
    ) {}

    public record UpdateOrderStatusRequest(
            @NotNull OrderStatus status
    ) {}

    public record OrderItemResponse(
            Long id,
            Long productId,
            String productName,
            String productSku,
            String productImageUrl,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal
    ) {
        public static OrderItemResponse from(OrderItem item) {
            return new OrderItemResponse(
                    item.getId(),
                    item.getProduct() != null ? item.getProduct().getId() : null,
                    item.getProductName(),
                    item.getProductSku(),
                    item.getProductImageUrl(),
                    item.getUnitPrice(),
                    item.getQuantity(),
                    item.getLineTotal()
            );
        }
    }

    public record OrderResponse(
            Long id,
            String orderNumber,
            Long customerId,
            String customerName,
            String customerEmail,
            OrderStatus status,
            ShippingMethod shippingMethod,
            String shippingMethodLabel,
            BigDecimal subtotal,
            BigDecimal shippingCost,
            BigDecimal totalAmount,
            String shippingName,
            String shippingAddress,
            String shippingPhone,
            List<OrderItemResponse> items,
            PaymentDtos.PaymentResponse payment,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static OrderResponse from(Order order) {
            return new OrderResponse(
                    order.getId(),
                    order.getOrderNumber(),
                    order.getCustomer().getId(),
                    order.getCustomer().getFullName(),
                    order.getCustomer().getEmail(),
                    order.getStatus(),
                    order.getShippingMethod(),
                    order.getShippingMethod().getLabel(),
                    order.getSubtotal(),
                    order.getShippingCost(),
                    order.getTotalAmount(),
                    order.getShippingName(),
                    order.getShippingAddress(),
                    order.getShippingPhone(),
                    order.getItems().stream().map(OrderItemResponse::from).toList(),
                    order.getPayment() != null ? PaymentDtos.PaymentResponse.from(order.getPayment()) : null,
                    order.getCreatedAt(),
                    order.getUpdatedAt()
            );
        }
    }
}
