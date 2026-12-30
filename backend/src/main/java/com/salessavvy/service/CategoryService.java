package com.salessavvy.service;

import com.salessavvy.dto.CategoryDtos;
import com.salessavvy.entity.Category;
import com.salessavvy.exception.BadRequestException;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.repository.CategoryRepository;
import com.salessavvy.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final RealtimeEventService realtimeEventService;

    public CategoryService(CategoryRepository categoryRepository,
                           ProductRepository productRepository,
                           RealtimeEventService realtimeEventService) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.realtimeEventService = realtimeEventService;
    }

    public List<CategoryDtos.CategoryResponse> getActiveCategories() {
        return categoryRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(CategoryDtos.CategoryResponse::from)
                .toList();
    }

    public List<CategoryDtos.CategoryResponse> getAllCategories() {
        return categoryRepository.findAllByOrderByNameAsc()
                .stream()
                .map(CategoryDtos.CategoryResponse::from)
                .toList();
    }

    @Transactional
    public CategoryDtos.CategoryResponse createCategory(CategoryDtos.CategoryRequest request) {
        String name = request.name().trim();
        String slug = buildSlug(request.slug() != null && !request.slug().isBlank() ? request.slug() : name);
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Category already exists: " + name);
        }
        if (categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new BadRequestException("Category slug already exists: " + slug);
        }
        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        category.setActive(request.active() == null || request.active());
        Category saved = categoryRepository.save(category);
        realtimeEventService.publish("CATEGORY_UPDATED", saved.getId(), saved.getName());
        return CategoryDtos.CategoryResponse.from(saved);
    }

    @Transactional
    public CategoryDtos.CategoryResponse updateCategory(Long id, CategoryDtos.CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        String name = request.name().trim();
        String slug = buildSlug(request.slug() != null && !request.slug().isBlank() ? request.slug() : name);

        if (!category.getName().equalsIgnoreCase(name) && categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Category already exists: " + name);
        }
        if (!category.getSlug().equalsIgnoreCase(slug) && categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new BadRequestException("Category slug already exists: " + slug);
        }

        category.setName(name);
        category.setSlug(slug);
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        if (request.active() != null) {
            category.setActive(request.active());
        }
        Category saved = categoryRepository.save(category);
        realtimeEventService.publish("CATEGORY_UPDATED", saved.getId(), saved.getName());
        return CategoryDtos.CategoryResponse.from(saved);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        productRepository.detachCategory(id);
        categoryRepository.delete(category);
        realtimeEventService.publish("CATEGORY_UPDATED", id, category.getName());
    }

    private String buildSlug(String input) {
        return input.trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }
}
