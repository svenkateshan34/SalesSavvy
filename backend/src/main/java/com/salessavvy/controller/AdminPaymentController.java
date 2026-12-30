package com.salessavvy.controller;

import com.salessavvy.dto.PaymentDtos;
import com.salessavvy.entity.PaymentGateway;
import com.salessavvy.entity.PaymentStatus;
import com.salessavvy.service.payment.PaymentService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/payments")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPaymentController {

    private final PaymentService paymentService;

    public AdminPaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public List<PaymentDtos.PaymentResponse> listPayments(
            @RequestParam(required = false) PaymentStatus status,
            @RequestParam(required = false) PaymentGateway gateway) {
        return paymentService.adminSearchPayments(status, gateway);
    }

    @PatchMapping("/{paymentId}/status")
    public PaymentDtos.PaymentResponse updateStatus(
            @PathVariable Long paymentId,
            @Valid @RequestBody PaymentDtos.UpdatePaymentStatusRequest request) {
        return paymentService.adminUpdatePaymentStatus(paymentId, request.status());
    }
}
