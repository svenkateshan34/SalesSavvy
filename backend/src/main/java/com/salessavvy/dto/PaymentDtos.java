package com.salessavvy.dto;

import com.salessavvy.entity.Payment;
import com.salessavvy.entity.PaymentGateway;
import com.salessavvy.entity.PaymentStatus;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;

public final class PaymentDtos {

    private PaymentDtos() {}

    public record InitiatePaymentRequest(
            @NotNull Long orderId,
            @NotNull PaymentGateway gateway,
            String accountIdentifier,
            String cardLast4,
            String paymentMethodLabel
    ) {}

    public record UpdatePaymentStatusRequest(
            @NotNull PaymentStatus status
    ) {}

    public record GatewayPublicConfig(
            PaymentGateway gateway,
            String displayName,
            String publicKey,
            boolean sandboxMode
    ) {}

    public record PaymentResponse(
            Long id,
            Long orderId,
            String orderNumber,
            String customerName,
            String customerEmail,
            PaymentGateway gateway,
            PaymentStatus status,
            String transactionId,
            String gatewayOrderRef,
            BigDecimal amount,
            String currency,
            String maskedAccount,
            Instant paidAt,
            Instant createdAt
    ) {
        public static PaymentResponse from(Payment p) {
            return new PaymentResponse(
                    p.getId(),
                    p.getOrder().getId(),
                    p.getOrder().getOrderNumber(),
                    p.getOrder().getCustomer().getFullName(),
                    p.getOrder().getCustomer().getEmail(),
                    p.getGateway(),
                    p.getStatus(),
                    p.getTransactionId(),
                    p.getGatewayOrderRef(),
                    p.getAmount(),
                    p.getCurrency(),
                    p.getMaskedAccount(),
                    p.getPaidAt(),
                    p.getCreatedAt()
            );
        }
    }
}
