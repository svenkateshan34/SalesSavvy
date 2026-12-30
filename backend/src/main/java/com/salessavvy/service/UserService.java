package com.salessavvy.service;

import com.salessavvy.dto.UserDtos;
import com.salessavvy.entity.Cart;
import com.salessavvy.entity.Role;
import com.salessavvy.entity.User;
import com.salessavvy.exception.BadRequestException;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.repository.CartRepository;
import com.salessavvy.repository.OrderRepository;
import com.salessavvy.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       CartRepository cartRepository,
                       OrderRepository orderRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserDtos.UserResponse> searchUsers(Role role, Boolean active, String query) {
        String normalizedQuery = (query == null || query.isBlank()) ? null : query.trim();
        return userRepository.searchUsers(role, active, normalizedQuery)
                .stream()
                .map(UserDtos.UserResponse::from)
                .toList();
    }

    public UserDtos.UserResponse getUser(Long id) {
        return UserDtos.UserResponse.from(findUserEntity(id));
    }

    @Transactional
    public UserDtos.UserResponse createUser(UserDtos.AdminCreateUserRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("Email is already registered: " + email);
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setPhone(request.phone());
        user.setAddress(request.address());
        user.setCity(request.city());
        user.setState(request.state());
        user.setPostalCode(request.postalCode());
        user.setCountry(request.country());
        user.setActive(request.active() == null || request.active());

        User saved = userRepository.save(user);
        if (saved.getRole() == Role.CUSTOMER) {
            Cart cart = new Cart();
            cart.setUser(saved);
            cartRepository.save(cart);
        }
        return UserDtos.UserResponse.from(saved);
    }

    @Transactional
    public UserDtos.UserResponse updateUser(Long id, UserDtos.AdminUpdateUserRequest request, Long currentAdminId) {
        User user = findUserEntity(id);
        if (user.getId().equals(currentAdminId) && request.active() != null && !request.active()) {
            throw new BadRequestException("You cannot deactivate your own active admin account.");
        }
        if (user.getId().equals(currentAdminId) && request.role() != Role.ADMIN) {
            throw new BadRequestException("You cannot demote your own admin role.");
        }

        user.setFullName(request.fullName().trim());
        user.setRole(request.role());
        user.setPhone(request.phone());
        user.setAddress(request.address());
        user.setCity(request.city());
        user.setState(request.state());
        user.setPostalCode(request.postalCode());
        user.setCountry(request.country());
        if (request.active() != null) {
            user.setActive(request.active());
        }
        return UserDtos.UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserDtos.UserResponse setActive(Long id, boolean active, Long currentAdminId) {
        User user = findUserEntity(id);
        if (user.getId().equals(currentAdminId) && !active) {
            throw new BadRequestException("You cannot deactivate your own active admin account.");
        }
        user.setActive(active);
        return UserDtos.UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id, Long currentAdminId) {
        if (id.equals(currentAdminId)) {
            throw new BadRequestException("You cannot delete your own account while signed in.");
        }
        User user = findUserEntity(id);
        if (user.getRole() == Role.ADMIN && userRepository.countByRole(Role.ADMIN) <= 1) {
            throw new BadRequestException("Cannot delete the last administrator account.");
        }
        if (!orderRepository.findByCustomerIdOrderByCreatedAtDesc(id).isEmpty()) {
            throw new BadRequestException("User has existing orders. Deactivate the account instead to preserve order history.");
        }
        cartRepository.findByUserId(id).ifPresent(cartRepository::delete);
        userRepository.delete(user);
    }

    @Transactional
    public UserDtos.UserResponse updateCustomerProfile(Long userId, UserDtos.CustomerProfileUpdateRequest request) {
        User user = findUserEntity(userId);
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone());
        user.setAddress(request.address());
        user.setCity(request.city());
        user.setState(request.state());
        user.setPostalCode(request.postalCode());
        user.setCountry(request.country());
        return UserDtos.UserResponse.from(userRepository.save(user));
    }

    public User findUserEntity(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }
}
