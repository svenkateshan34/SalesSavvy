package com.salessavvy.controller;

import com.salessavvy.dto.OrderDtos;
import com.salessavvy.entity.OrderStatus;
import com.salessavvy.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderDtos.OrderResponse> listOrders(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) String query) {
        return orderService.adminSearchOrders(status, query);
    }

    @PatchMapping("/{orderId}/status")
    public OrderDtos.OrderResponse updateStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderDtos.UpdateOrderStatusRequest request) {
        return orderService.adminUpdateOrderStatus(orderId, request.status());
    }
}
