package com.salessavvy.service.payment;

import com.salessavvy.config.AppProperties;
import com.salessavvy.dto.PaymentDtos;
import com.salessavvy.entity.Order;
import com.salessavvy.entity.PaymentGateway;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class PayPalGatewayClient implements PaymentGatewayClient {

    private final AppProperties appProperties;

    public PayPalGatewayClient(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @Override
    public PaymentGateway gateway() {
        return PaymentGateway.PAYPAL;
    }

    @Override
    public PaymentDtos.GatewayPublicConfig publicConfig() {
        String clientId = appProperties.getPayments().getPaypal().getClientId();
        boolean sandbox = appProperties.getPayments().getPaypal().isSandbox();
        return new PaymentDtos.GatewayPublicConfig(PaymentGateway.PAYPAL, "PayPal Checkout", clientId, sandbox);
    }

    @Override
    public GatewayChargeResult charge(Order order, PaymentDtos.InitiatePaymentRequest request) {
        String tokenSuffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        String txId = "PAYID-" + tokenSuffix;
        String orderRef = "PP-ORD-" + order.getOrderNumber();
        String masked = maskEmail(request.accountIdentifier());
        String sensitivePayload = String.format(
                "gateway=PAYPAL|order=%s|amount=%s|payer=%s",
                order.getOrderNumber(),
                order.getTotalAmount(),
                request.accountIdentifier() != null ? request.accountIdentifier() : order.getCustomer().getEmail()
        );
        return new GatewayChargeResult(true, txId, orderRef, masked, sensitivePayload);
    }

    private String maskEmail(String email) {
        if (email == null || email.isBlank()) {
            return "PayPal Wallet ••••";
        }
        String trimmed = email.trim();
        int at = trimmed.indexOf('@');
        if (at > 1) {
            return "PayPal " + trimmed.charAt(0) + "***" + trimmed.substring(at);
        }
        return "PayPal " + trimmed;
    }
}
