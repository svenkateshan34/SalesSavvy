package com.salessavvy.service.payment;

import com.salessavvy.dto.PaymentDtos;
import com.salessavvy.entity.Order;
import com.salessavvy.entity.OrderStatus;
import com.salessavvy.entity.Payment;
import com.salessavvy.entity.PaymentGateway;
import com.salessavvy.entity.PaymentStatus;
import com.salessavvy.exception.BadRequestException;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.repository.OrderRepository;
import com.salessavvy.repository.PaymentRepository;
import com.salessavvy.security.EncryptionService;
import com.salessavvy.service.RealtimeEventService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final EncryptionService encryptionService;
    private final RealtimeEventService realtimeEventService;
    private final Map<PaymentGateway, PaymentGatewayClient> gatewayClients = new EnumMap<>(PaymentGateway.class);

    public PaymentService(PaymentRepository paymentRepository,
                          OrderRepository orderRepository,
                          EncryptionService encryptionService,
                          RealtimeEventService realtimeEventService,
                          List<PaymentGatewayClient> clients) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.encryptionService = encryptionService;
        this.realtimeEventService = realtimeEventService;
        for (PaymentGatewayClient client : clients) {
            gatewayClients.put(client.gateway(), client);
        }
    }

    public List<PaymentDtos.GatewayPublicConfig> getAvailableGateways() {
        return List.of(PaymentGateway.STRIPE, PaymentGateway.RAZORPAY, PaymentGateway.PAYPAL)
                .stream()
                .map(gatewayClients::get)
                .map(PaymentGatewayClient::publicConfig)
                .toList();
    }

    @Transactional
    public PaymentDtos.PaymentResponse processCustomerPayment(Long customerId, PaymentDtos.InitiatePaymentRequest request) {
        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new AccessDeniedException("You can only pay for your own orders.");
        }
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot pay for a cancelled order.");
        }

        Payment existing = paymentRepository.findByOrderId(order.getId()).orElse(null);
        if (existing != null && existing.getStatus() == PaymentStatus.COMPLETED) {
            throw new BadRequestException("This order has already been paid.");
        }

        PaymentGatewayClient client = gatewayClients.get(request.gateway());
        if (client == null) {
            throw new BadRequestException("Unsupported payment gateway: " + request.gateway());
        }

        PaymentGatewayClient.GatewayChargeResult result = client.charge(order, request);

        Payment payment = existing != null ? existing : new Payment();
        payment.setOrder(order);
        payment.setGateway(request.gateway());
        payment.setAmount(order.getTotalAmount());
        payment.setCurrency("INR");
        payment.setTransactionId(result.transactionId());
        payment.setGatewayOrderRef(result.gatewayOrderRef());
        payment.setMaskedAccount(result.maskedAccount());
        payment.setEncryptedDetails(encryptionService.encrypt(result.rawSensitiveSummary()));

        if (result.success()) {
            payment.setStatus(PaymentStatus.COMPLETED);
            payment.setPaidAt(Instant.now());
        } else {
            payment.setStatus(PaymentStatus.FAILED);
        }

        Payment saved = paymentRepository.save(payment);
        order.setPayment(saved);
        realtimeEventService.publish("PAYMENT_COMPLETED", saved.getId(), saved.getStatus().name());
        return PaymentDtos.PaymentResponse.from(saved);
    }

    public List<PaymentDtos.PaymentResponse> adminSearchPayments(PaymentStatus status, PaymentGateway gateway) {
        return paymentRepository.searchPayments(status, gateway)
                .stream()
                .map(PaymentDtos.PaymentResponse::from)
                .toList();
    }

    @Transactional
    public PaymentDtos.PaymentResponse adminUpdatePaymentStatus(Long paymentId, PaymentStatus status) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found"));
        payment.setStatus(status);
        if (status == PaymentStatus.COMPLETED && payment.getPaidAt() == null) {
            payment.setPaidAt(Instant.now());
        }
        Payment saved = paymentRepository.save(payment);
        realtimeEventService.publish("PAYMENT_STATUS_UPDATED", saved.getId(), status.name());
        return PaymentDtos.PaymentResponse.from(saved);
    }
}
