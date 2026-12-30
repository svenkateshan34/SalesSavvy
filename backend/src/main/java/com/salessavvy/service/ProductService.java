package com.salessavvy.service;

import com.salessavvy.dto.ProductDtos;
import com.salessavvy.entity.Category;
import com.salessavvy.entity.Product;
import com.salessavvy.exception.BadRequestException;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.repository.CartItemRepository;
import com.salessavvy.repository.CategoryRepository;
import com.salessavvy.repository.OrderItemRepository;
import com.salessavvy.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderItemRepository orderItemRepository;
    private final RealtimeEventService realtimeEventService;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          CartItemRepository cartItemRepository,
                          OrderItemRepository orderItemRepository,
                          RealtimeEventService realtimeEventService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.cartItemRepository = cartItemRepository;
        this.orderItemRepository = orderItemRepository;
        this.realtimeEventService = realtimeEventService;
    }

    public List<ProductDtos.ProductResponse> searchProducts(boolean activeOnly, Long categoryId, String tag, String query) {
        String cleanTag = (tag == null || tag.isBlank()) ? null : tag.trim();
        String cleanQuery = (query == null || query.isBlank()) ? null : query.trim();
        return productRepository.searchProducts(activeOnly, categoryId, cleanTag, cleanQuery)
                .stream()
                .map(ProductDtos.ProductResponse::from)
                .toList();
    }

    public ProductDtos.ProductResponse getProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return ProductDtos.ProductResponse.from(product);
    }

    public Set<String> getAllActiveTags() {
        Set<String> tags = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        productRepository.findAll().stream()
                .filter(Product::isActive)
                .forEach(p -> tags.addAll(p.getTags()));
        return tags;
    }

    @Transactional
    public ProductDtos.ProductResponse createProduct(ProductDtos.ProductRequest request) {
        String sku = request.sku().trim().toUpperCase();
        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw new BadRequestException("SKU already exists: " + sku);
        }

        Product product = new Product();
        applyProductFields(product, request, sku);
        Product saved = productRepository.save(product);
        realtimeEventService.publish("PRODUCT_CREATED", saved.getId(), saved.getName());
        return ProductDtos.ProductResponse.from(saved);
    }

    @Transactional
    public ProductDtos.ProductResponse updateProduct(Long id, ProductDtos.ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        String sku = request.sku().trim().toUpperCase();
        if (!product.getSku().equalsIgnoreCase(sku) && productRepository.existsBySkuIgnoreCase(sku)) {
            throw new BadRequestException("SKU already exists: " + sku);
        }

        applyProductFields(product, request, sku);
        Product saved = productRepository.save(product);
        realtimeEventService.publish("PRODUCT_UPDATED", saved.getId(), saved.getName());
        return ProductDtos.ProductResponse.from(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        cartItemRepository.deleteByProductId(id);
        orderItemRepository.detachProduct(id);
        productRepository.delete(product);
        realtimeEventService.publish("PRODUCT_DELETED", id, product.getName());
    }

    private void applyProductFields(Product product, ProductDtos.ProductRequest request, String normalizedSku) {
        product.setName(request.name().trim());
        product.setSku(normalizedSku);
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());
        product.setActive(request.active() == null || request.active());

        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.categoryId()));
            product.setCategory(category);
        } else {
            product.setCategory(null);
        }

        Set<String> cleanedTags = new LinkedHashSet<>();
        if (request.tags() != null) {
            for (String tag : request.tags()) {
                if (tag != null && !tag.isBlank()) {
                    cleanedTags.add(tag.trim().toLowerCase());
                }
            }
        }
        product.setTags(cleanedTags);

        List<String> cleanedImages = new ArrayList<>();
        if (request.imageUrls() != null) {
            for (String url : request.imageUrls()) {
                if (url != null && !url.isBlank()) {
                    cleanedImages.add(url.trim());
                }
            }
        }
        product.setImageUrls(cleanedImages);
    }
}
