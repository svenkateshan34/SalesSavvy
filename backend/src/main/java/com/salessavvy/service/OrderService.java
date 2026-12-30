package com.salessavvy.service;

import com.salessavvy.dto.OrderDtos;
import com.salessavvy.entity.*;
import com.salessavvy.exception.BadRequestException;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.repository.CartRepository;
import com.salessavvy.repository.OrderRepository;
import com.salessavvy.repository.ProductRepository;
import com.salessavvy.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final RealtimeEventService realtimeEventService;

    public OrderService(OrderRepository orderRepository,
                        CartRepository cartRepository,
                        ProductRepository productRepository,
                        UserRepository userRepository,
                        RealtimeEventService realtimeEventService) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.realtimeEventService = realtimeEventService;
    }

    @Transactional
    public OrderDtos.OrderResponse placeOrder(Long customerId, OrderDtos.CreateOrderRequest request) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByUserId(customerId)
                .orElseThrow(() -> new BadRequestException("Your shopping cart is empty."));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot place an order with an empty cart.");
        }

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setCustomer(customer);
        order.setStatus(OrderStatus.PENDING);
        order.setShippingMethod(request.shippingMethod());
        order.setShippingName(request.shippingName().trim());
        order.setShippingAddress(request.shippingAddress().trim());
        order.setShippingPhone(request.shippingPhone().trim());

        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getItems()) {
            Product product = productRepository.findById(cartItem.getProduct().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product no longer exists"));
            if (!product.isActive()) {
                throw new BadRequestException("Product is no longer active: " + product.getName());
            }
            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new BadRequestException("Insufficient stock for " + product.getName()
                        + " (available: " + product.getStockQuantity() + ")");
            }

            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setProductSku(product.getSku());
            orderItem.setProductImageUrl(product.getImageUrls().isEmpty() ? null : product.getImageUrls().get(0));
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setQuantity(cartItem.getQuantity());
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            orderItem.setLineTotal(lineTotal);

            order.getItems().add(orderItem);
            subtotal = subtotal.add(lineTotal);
        }

        BigDecimal shippingCost = request.shippingMethod().getCost();
        order.setSubtotal(subtotal);
        order.setShippingCost(shippingCost);
        order.setTotalAmount(subtotal.add(shippingCost));

        Order savedOrder = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        realtimeEventService.publish("ORDER_CREATED", savedOrder.getId(), savedOrder.getOrderNumber());
        return OrderDtos.OrderResponse.from(savedOrder);
    }

    public List<OrderDtos.OrderResponse> getCustomerOrders(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(OrderDtos.OrderResponse::from)
                .toList();
    }

    public OrderDtos.OrderResponse getCustomerOrder(Long customerId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getCustomer().getId().equals(customerId)) {
            throw new AccessDeniedException("You do not have access to this order.");
        }
        return OrderDtos.OrderResponse.from(order);
    }

    public List<OrderDtos.OrderResponse> adminSearchOrders(OrderStatus status, String query) {
        String cleanQuery = (query == null || query.isBlank()) ? null : query.trim();
        return orderRepository.searchOrders(status, cleanQuery)
                .stream()
                .map(OrderDtos.OrderResponse::from)
                .toList();
    }

    @Transactional
    public OrderDtos.OrderResponse adminUpdateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        OrderStatus previous = order.getStatus();
        if (previous == OrderStatus.CANCELLED && newStatus != OrderStatus.CANCELLED) {
            throw new BadRequestException("Cancelled orders cannot be reopened.");
        }
        if (newStatus == OrderStatus.CANCELLED && previous != OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                if (item.getProduct() != null) {
                    Product product = item.getProduct();
                    product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                    productRepository.save(product);
                }
            }
        }
        order.setStatus(newStatus);
        Order saved = orderRepository.save(order);
        realtimeEventService.publish("ORDER_STATUS_UPDATED", saved.getId(), newStatus.name());
        return OrderDtos.OrderResponse.from(saved);
    }

    private String generateOrderNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String randomPart = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "SS-" + datePart + "-" + randomPart;
    }
}
