package com.salessavvy.controller;

import com.salessavvy.dto.CategoryDtos;
import com.salessavvy.dto.ProductDtos;
import com.salessavvy.entity.ShippingMethod;
import com.salessavvy.service.CategoryService;
import com.salessavvy.service.ProductService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final ProductService productService;
    private final CategoryService categoryService;

    public CatalogController(ProductService productService, CategoryService categoryService) {
        this.productService = productService;
        this.categoryService = categoryService;
    }

    @GetMapping("/products")
    public List<ProductDtos.ProductResponse> listProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String query) {
        return productService.searchProducts(true, categoryId, tag, query);
    }

    @GetMapping("/products/{id}")
    public ProductDtos.ProductResponse getProduct(@PathVariable Long id) {
        return productService.getProduct(id);
    }

    @GetMapping("/categories")
    public List<CategoryDtos.CategoryResponse> listCategories() {
        return categoryService.getActiveCategories();
    }

    @GetMapping("/tags")
    public Set<String> listTags() {
        return productService.getAllActiveTags();
    }

    @GetMapping("/shipping-methods")
    public List<ShippingOptionDto> shippingMethods() {
        return Arrays.stream(ShippingMethod.values())
                .map(m -> new ShippingOptionDto(m.name(), m.getLabel(), m.getCost()))
                .toList();
    }

    public record ShippingOptionDto(String code, String label, BigDecimal cost) {}
}
