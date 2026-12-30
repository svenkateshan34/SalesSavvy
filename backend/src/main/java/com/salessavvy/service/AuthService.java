package com.salessavvy.service;

import com.salessavvy.config.AppProperties;
import com.salessavvy.dto.AuthDtos;
import com.salessavvy.dto.UserDtos;
import com.salessavvy.entity.Cart;
import com.salessavvy.entity.Role;
import com.salessavvy.entity.User;
import com.salessavvy.exception.BadRequestException;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.repository.CartRepository;
import com.salessavvy.repository.UserRepository;
import com.salessavvy.security.JwtService;
import com.salessavvy.security.UserPrincipal;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AppProperties appProperties;
    private final EmailService emailService;

    public AuthService(UserRepository userRepository,
                       CartRepository cartRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       AppProperties appProperties,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.appProperties = appProperties;
        this.emailService = emailService;
    }

    public AuthDtos.AuthResponse loginAdmin(AuthDtos.LoginRequest request) {
        return authenticateWithRequiredRole(request, Role.ADMIN,
                "Access restricted: this login portal is for administrators only.");
    }

    public AuthDtos.AuthResponse loginCustomer(AuthDtos.LoginRequest request) {
        return authenticateWithRequiredRole(request, Role.CUSTOMER,
                "Administrator accounts must sign in using the dedicated Admin Login page.");
    }

    @Transactional
    public AuthDtos.AuthResponse registerCustomer(AuthDtos.RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email().trim())) {
            throw new BadRequestException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setPhone(trimOrNull(request.phone()));
        user.setAddress(trimOrNull(request.address()));
        user.setCity(trimOrNull(request.city()));
        user.setState(trimOrNull(request.state()));
        user.setPostalCode(trimOrNull(request.postalCode()));
        user.setCountry(trimOrNull(request.country()));
        user.setRole(Role.CUSTOMER);
        user.setActive(true);

        User saved = userRepository.save(user);

        Cart cart = new Cart();
        cart.setUser(saved);
        cartRepository.save(cart);

        boolean emailSent = emailService.sendRegistrationWelcomeEmail(saved);

        UserPrincipal principal = new UserPrincipal(saved);
        String token = jwtService.generateToken(principal);
        return AuthDtos.AuthResponse.registered(
                token,
                appProperties.getJwt().getExpirationMs(),
                UserDtos.UserResponse.from(saved),
                emailSent
        );
    }

    @Transactional
    public void changePassword(Long userId, AuthDtos.PasswordChangeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private AuthDtos.AuthResponse authenticateWithRequiredRole(AuthDtos.LoginRequest request, Role requiredRole, String roleMismatchMsg) {
        Authentication auth;
        try {
            auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())
            );
        } catch (BadCredentialsException ex) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        if (principal.getRole() != requiredRole) {
            throw new AccessDeniedException(roleMismatchMsg);
        }

        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String token = jwtService.generateToken(principal);
        return AuthDtos.AuthResponse.of(token, appProperties.getJwt().getExpirationMs(), UserDtos.UserResponse.from(user));
    }

    private String trimOrNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
