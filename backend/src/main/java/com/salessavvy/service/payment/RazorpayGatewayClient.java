package com.salessavvy.service.payment;

import com.salessavvy.config.AppProperties;
import com.salessavvy.dto.PaymentDtos;
import com.salessavvy.entity.Order;
import com.salessavvy.entity.PaymentGateway;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class RazorpayGatewayClient implements PaymentGatewayClient {

    private final AppProperties appProperties;

    public RazorpayGatewayClient(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @Override
    public PaymentGateway gateway() {
        return PaymentGateway.RAZORPAY;
    }

    @Override
    public PaymentDtos.GatewayPublicConfig publicConfig() {
        String keyId = appProperties.getPayments().getRazorpay().getKeyId();
        boolean sandbox = keyId == null || keyId.startsWith("rzp_test");
        return new PaymentDtos.GatewayPublicConfig(PaymentGateway.RAZORPAY, "Razorpay (Cards, UPI, NetBanking)", keyId, sandbox);
    }

    @Override
    public GatewayChargeResult charge(Order order, PaymentDtos.InitiatePaymentRequest request) {
        String tokenSuffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        String txId = "pay_rzp_" + tokenSuffix;
        String orderRef = "order_rzp_" + order.getOrderNumber();
        String masked = buildMasked(request, "Razorpay UPI/Card");
        String sensitivePayload = String.format(
                "gateway=RAZORPAY|order=%s|amount=%s|account=%s|method=%s",
                order.getOrderNumber(),
                order.getTotalAmount(),
                request.accountIdentifier() != null ? request.accountIdentifier() : "test-upi",
                request.paymentMethodLabel() != null ? request.paymentMethodLabel() : "UPI"
        );
        return new GatewayChargeResult(true, txId, orderRef, masked, sensitivePayload);
    }

    private String buildMasked(PaymentDtos.InitiatePaymentRequest req, String fallback) {
        if (req.cardLast4() != null && !req.cardLast4().isBlank()) {
            return "Razorpay Card •••• " + req.cardLast4().trim();
        }
        if (req.accountIdentifier() != null && !req.accountIdentifier().isBlank()) {
            String id = req.accountIdentifier().trim();
            int at = id.indexOf('@');
            if (at > 2) {
                return "Razorpay UPI " + id.substring(0, 2) + "***" + id.substring(at);
            }
            return "Razorpay " + id;
        }
        return fallback;
    }
}
