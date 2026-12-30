package com.salessavvy.controller;

import com.salessavvy.dto.PaymentDtos;
import com.salessavvy.security.UserPrincipal;
import com.salessavvy.service.payment.PaymentService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/gateways")
    public List<PaymentDtos.GatewayPublicConfig> getGateways() {
        return paymentService.getAvailableGateways();
    }

    @PostMapping("/charge")
    public PaymentDtos.PaymentResponse chargeOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PaymentDtos.InitiatePaymentRequest request) {
        return paymentService.processCustomerPayment(principal.getId(), request);
    }
}
