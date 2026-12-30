package com.salessavvy.service.payment;

import com.salessavvy.config.AppProperties;
import com.salessavvy.dto.PaymentDtos;
import com.salessavvy.entity.Order;
import com.salessavvy.entity.PaymentGateway;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class StripeGatewayClient implements PaymentGatewayClient {

    private final AppProperties appProperties;

    public StripeGatewayClient(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @Override
    public PaymentGateway gateway() {
        return PaymentGateway.STRIPE;
    }

    @Override
    public PaymentDtos.GatewayPublicConfig publicConfig() {
        String pubKey = appProperties.getPayments().getStripe().getPublishableKey();
        boolean sandbox = pubKey == null || pubKey.startsWith("pk_test");
        return new PaymentDtos.GatewayPublicConfig(PaymentGateway.STRIPE, "Stripe (Credit / Debit Card)", pubKey, sandbox);
    }

    @Override
    public GatewayChargeResult charge(Order order, PaymentDtos.InitiatePaymentRequest request) {
        String tokenSuffix = UUID.randomUUID().toString().replace("-", "").substring(0, 14);
        String txId = "pi_" + tokenSuffix;
        String orderRef = "cs_test_" + order.getOrderNumber();
        String last4 = (request.cardLast4() != null && !request.cardLast4().isBlank())
                ? request.cardLast4().trim()
                : "4242";
        String brand = (request.paymentMethodLabel() != null && !request.paymentMethodLabel().isBlank())
                ? request.paymentMethodLabel().trim()
                : "Card";
        String masked = "Stripe " + brand + " •••• " + last4;
        String sensitivePayload = String.format(
                "gateway=STRIPE|order=%s|amount=%s|brand=%s|last4=%s",
                order.getOrderNumber(),
                order.getTotalAmount(),
                brand,
                last4
        );
        return new GatewayChargeResult(true, txId, orderRef, masked, sensitivePayload);
    }
}
