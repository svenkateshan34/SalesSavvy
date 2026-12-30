package com.salessavvy.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public final class ReportDtos {

    private ReportDtos() {}

    public record TopProductStat(
            Long productId,
            String productName,
            String productSku,
            long unitsSold,
            BigDecimal revenue
    ) {}

    public record DailyRevenuePoint(
            String date,
            long orderCount,
            BigDecimal revenue
    ) {}

    public record SalesReportResponse(
            BigDecimal totalRevenue,
            BigDecimal paidRevenue,
            long totalOrders,
            long pendingOrders,
            long approvedOrders,
            long shippedOrders,
            long deliveredOrders,
            long cancelledOrders,
            long totalCustomers,
            long activeCustomers,
            long activeProducts,
            long lowStockCount,
            Map<String, Long> ordersByStatus,
            Map<String, BigDecimal> revenueByGateway,
            List<DailyRevenuePoint> dailyRevenue,
            List<TopProductStat> topProducts,
            List<ProductDtos.ProductResponse> lowStockProducts
    ) {}
}
