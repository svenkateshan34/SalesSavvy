package com.salessavvy.repository;

import com.salessavvy.entity.Order;
import com.salessavvy.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Order> findAllByOrderByCreatedAtDesc();
    long countByStatus(OrderStatus status);

    @Query("""
            SELECT o FROM Order o
            WHERE (:status IS NULL OR o.status = :status)
              AND (:query IS NULL OR LOWER(o.orderNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(o.customer.email) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(o.customer.fullName) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY o.createdAt DESC
            """)
    List<Order> searchOrders(@Param("status") OrderStatus status, @Param("query") String query);
}
