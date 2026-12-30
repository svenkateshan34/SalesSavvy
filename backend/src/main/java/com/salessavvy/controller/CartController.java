package com.salessavvy.controller;

import com.salessavvy.dto.CartDtos;
import com.salessavvy.security.UserPrincipal;
import com.salessavvy.service.CartService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartDtos.CartResponse getCart(@AuthenticationPrincipal UserPrincipal principal) {
        return cartService.getCart(principal.getId());
    }

    @PostMapping("/items")
    public CartDtos.CartResponse addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CartDtos.AddToCartRequest request) {
        return cartService.addToCart(principal.getId(), request);
    }

    @PutMapping("/items/{itemId}")
    public CartDtos.CartResponse updateItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long itemId,
            @Valid @RequestBody CartDtos.UpdateCartItemRequest request) {
        return cartService.updateCartItem(principal.getId(), itemId, request.quantity());
    }

    @DeleteMapping("/items/{itemId}")
    public CartDtos.CartResponse removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long itemId) {
        return cartService.removeCartItem(principal.getId(), itemId);
    }

    @DeleteMapping
    public void clearCart(@AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getId());
    }
}
