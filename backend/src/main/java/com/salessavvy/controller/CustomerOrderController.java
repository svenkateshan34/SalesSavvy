package com.salessavvy.controller;

import com.salessavvy.dto.OrderDtos;
import com.salessavvy.security.UserPrincipal;
import com.salessavvy.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class CustomerOrderController {

    private final OrderService orderService;

    public CustomerOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderDtos.OrderResponse> placeOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody OrderDtos.CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.placeOrder(principal.getId(), request));
    }

    @GetMapping
    public List<OrderDtos.OrderResponse> myOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return orderService.getCustomerOrders(principal.getId());
    }

    @GetMapping("/{orderId}")
    public OrderDtos.OrderResponse myOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long orderId) {
        return orderService.getCustomerOrder(principal.getId(), orderId);
    }
}
