package com.salessavvy.service.payment;

import com.salessavvy.dto.PaymentDtos;
import com.salessavvy.entity.Order;
import com.salessavvy.entity.PaymentGateway;

public interface PaymentGatewayClient {

    PaymentGateway gateway();

    PaymentDtos.GatewayPublicConfig publicConfig();

    GatewayChargeResult charge(Order order, PaymentDtos.InitiatePaymentRequest request);

    record GatewayChargeResult(
            boolean success,
            String transactionId,
            String gatewayOrderRef,
            String maskedAccount,
            String rawSensitiveSummary
    ) {}
}
