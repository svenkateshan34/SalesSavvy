package com.salessavvy.repository;

import com.salessavvy.entity.Payment;
import com.salessavvy.entity.PaymentGateway;
import com.salessavvy.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByOrderId(Long orderId);
    List<Payment> findAllByOrderByCreatedAtDesc();

    @Query("""
            SELECT p FROM Payment p
            WHERE (:status IS NULL OR p.status = :status)
              AND (:gateway IS NULL OR p.gateway = :gateway)
            ORDER BY p.createdAt DESC
            """)
    List<Payment> searchPayments(@Param("status") PaymentStatus status,
                                 @Param("gateway") PaymentGateway gateway);
}
