package com.salessavvy.service;

import com.salessavvy.dto.ProductDtos;
import com.salessavvy.dto.ReportDtos;
import com.salessavvy.entity.*;
import com.salessavvy.repository.OrderRepository;
import com.salessavvy.repository.PaymentRepository;
import com.salessavvy.repository.ProductRepository;
import com.salessavvy.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ReportService {

    private static final int LOW_STOCK_THRESHOLD = 10;
    private static final DateTimeFormatter DAY_FORMAT = DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneOffset.UTC);

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public ReportService(OrderRepository orderRepository,
                         PaymentRepository paymentRepository,
                         UserRepository userRepository,
                         ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    public ReportDtos.SalesReportResponse generateSalesReport() {
        List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();
        List<Payment> allPayments = paymentRepository.findAllByOrderByCreatedAtDesc();

        BigDecimal totalRevenue = BigDecimal.ZERO;
        Map<String, Long> ordersByStatus = new LinkedHashMap<>();
        for (OrderStatus status : OrderStatus.values()) {
            ordersByStatus.put(status.name(), 0L);
        }

        Map<String, DailyAccumulator> dailyMap = new TreeMap<>();
        Map<String, TopProductAccumulator> topProductMap = new LinkedHashMap<>();

        for (Order order : allOrders) {
            ordersByStatus.merge(order.getStatus().name(), 1L, Long::sum);
            if (order.getStatus() != OrderStatus.CANCELLED) {
                totalRevenue = totalRevenue.add(order.getTotalAmount());
                String day = DAY_FORMAT.format(order.getCreatedAt());
                dailyMap.computeIfAbsent(day, k -> new DailyAccumulator()).add(order.getTotalAmount());

                for (OrderItem item : order.getItems()) {
                    String key = item.getProductSku();
                    topProductMap.computeIfAbsent(key, k -> new TopProductAccumulator(
                            item.getProduct() != null ? item.getProduct().getId() : null,
                            item.getProductName(),
                            item.getProductSku()
                    )).add(item.getQuantity(), item.getLineTotal());
                }
            }
        }

        BigDecimal paidRevenue = BigDecimal.ZERO;
        Map<String, BigDecimal> revenueByGateway = new LinkedHashMap<>();
        for (PaymentGateway gw : PaymentGateway.values()) {
            revenueByGateway.put(gw.name(), BigDecimal.ZERO);
        }
        for (Payment payment : allPayments) {
            if (payment.getStatus() == PaymentStatus.COMPLETED) {
                paidRevenue = paidRevenue.add(payment.getAmount());
                revenueByGateway.merge(payment.getGateway().name(), payment.getAmount(), BigDecimal::add);
            }
        }

        List<ReportDtos.DailyRevenuePoint> dailyRevenue = dailyMap.entrySet().stream()
                .map(e -> new ReportDtos.DailyRevenuePoint(e.getKey(), e.getValue().count, e.getValue().revenue))
                .toList();

        List<ReportDtos.TopProductStat> topProducts = topProductMap.values().stream()
                .sorted(Comparator.comparing((TopProductAccumulator a) -> a.revenue).reversed())
                .limit(10)
                .map(a -> new ReportDtos.TopProductStat(a.productId, a.name, a.sku, a.unitsSold, a.revenue))
                .toList();

        List<ProductDtos.ProductResponse> lowStockProducts = productRepository
                .findByStockQuantityLessThanEqualAndActiveTrueOrderByStockQuantityAsc(LOW_STOCK_THRESHOLD)
                .stream()
                .map(ProductDtos.ProductResponse::from)
                .toList();

        return new ReportDtos.SalesReportResponse(
                totalRevenue,
                paidRevenue,
                allOrders.size(),
                ordersByStatus.getOrDefault(OrderStatus.PENDING.name(), 0L),
                ordersByStatus.getOrDefault(OrderStatus.APPROVED.name(), 0L),
                ordersByStatus.getOrDefault(OrderStatus.SHIPPED.name(), 0L),
                ordersByStatus.getOrDefault(OrderStatus.DELIVERED.name(), 0L),
                ordersByStatus.getOrDefault(OrderStatus.CANCELLED.name(), 0L),
                userRepository.countByRole(Role.CUSTOMER),
                userRepository.countByRoleAndActiveTrue(Role.CUSTOMER),
                productRepository.countByActiveTrue(),
                lowStockProducts.size(),
                ordersByStatus,
                revenueByGateway,
                dailyRevenue,
                topProducts,
                lowStockProducts
        );
    }

    public String exportOrdersCsv() {
        StringBuilder sb = new StringBuilder();
        sb.append("OrderNumber,CustomerName,CustomerEmail,OrderStatus,ShippingMethod,Subtotal,ShippingCost,TotalAmount,PaymentGateway,PaymentStatus,TransactionId,CreatedAt\n");
        for (Order o : orderRepository.findAllByOrderByCreatedAtDesc()) {
            Payment p = o.getPayment();
            sb.append(csv(o.getOrderNumber())).append(',')
                    .append(csv(o.getCustomer().getFullName())).append(',')
                    .append(csv(o.getCustomer().getEmail())).append(',')
                    .append(o.getStatus().name()).append(',')
                    .append(o.getShippingMethod().name()).append(',')
                    .append(o.getSubtotal()).append(',')
                    .append(o.getShippingCost()).append(',')
                    .append(o.getTotalAmount()).append(',')
                    .append(p != null ? p.getGateway().name() : "N/A").append(',')
                    .append(p != null ? p.getStatus().name() : "UNPAID").append(',')
                    .append(p != null && p.getTransactionId() != null ? csv(p.getTransactionId()) : "").append(',')
                    .append(o.getCreatedAt()).append('\n');
        }
        return sb.toString();
    }

    private String csv(String value) {
        if (value == null) return "";
        String escaped = value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }

    private static class DailyAccumulator {
        long count = 0;
        BigDecimal revenue = BigDecimal.ZERO;

        void add(BigDecimal amount) {
            count++;
            revenue = revenue.add(amount);
        }
    }

    private static class TopProductAccumulator {
        final Long productId;
        final String name;
        final String sku;
        long unitsSold = 0;
        BigDecimal revenue = BigDecimal.ZERO;

        TopProductAccumulator(Long productId, String name, String sku) {
            this.productId = productId;
            this.name = name;
            this.sku = sku;
        }

        void add(int qty, BigDecimal lineTotal) {
            unitsSold += qty;
            revenue = revenue.add(lineTotal);
        }
    }
}
