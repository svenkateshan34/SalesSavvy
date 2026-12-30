package com.salessavvy.repository;

import com.salessavvy.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySkuIgnoreCase(String sku);
    boolean existsBySkuIgnoreCase(String sku);
    long countByActiveTrue();
    List<Product> findByStockQuantityLessThanEqualAndActiveTrueOrderByStockQuantityAsc(int threshold);

    @Modifying
    @Query("UPDATE Product p SET p.category = NULL WHERE p.category.id = :categoryId")
    void detachCategory(@Param("categoryId") Long categoryId);

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN p.category c
            LEFT JOIN p.tags t
            WHERE (:activeOnly = false OR p.active = true)
              AND (:categoryId IS NULL OR c.id = :categoryId)
              AND (:tag IS NULL OR LOWER(t) = LOWER(:tag))
              AND (:query IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(t) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY p.createdAt DESC
            """)
    List<Product> searchProducts(@Param("activeOnly") boolean activeOnly,
                                 @Param("categoryId") Long categoryId,
                                 @Param("tag") String tag,
                                 @Param("query") String query);
}
