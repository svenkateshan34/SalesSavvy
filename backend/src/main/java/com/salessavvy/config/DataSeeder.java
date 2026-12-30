package com.salessavvy.config;

import com.salessavvy.entity.*;
import com.salessavvy.repository.*;
import com.salessavvy.security.EncryptionService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;

/**
 * Seeds initial demo data (Admin, Customer, Categories, Products, Sample Orders) on first startup.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;
    private final EncryptionService encryptionService;

    public DataSeeder(UserRepository userRepository,
                      CategoryRepository categoryRepository,
                      ProductRepository productRepository,
                      CartRepository cartRepository,
                      OrderRepository orderRepository,
                      PasswordEncoder passwordEncoder,
                      EncryptionService encryptionService) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.cartRepository = cartRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
        this.encryptionService = encryptionService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        User admin = new User();
        admin.setFullName("Sales Savvy Admin");
        admin.setEmail("admin@salessavvy.com");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setRole(Role.ADMIN);
        admin.setPhone("+1-555-0100");
        admin.setCity("Austin");
        admin.setState("TX");
        admin.setCountry("USA");
        admin.setActive(true);
        userRepository.save(admin);

        User customer = new User();
        customer.setFullName("Alex Mercer");
        customer.setEmail("customer@salessavvy.com");
        customer.setPassword(passwordEncoder.encode("Customer@123"));
        customer.setRole(Role.CUSTOMER);
        customer.setPhone("+1-555-0199");
        customer.setAddress("742 Evergreen Terrace");
        customer.setCity("Seattle");
        customer.setState("WA");
        customer.setPostalCode("98101");
        customer.setCountry("USA");
        customer.setActive(true);
        customer = userRepository.save(customer);

        Cart cart = new Cart();
        cart.setUser(customer);
        cartRepository.save(cart);

        Category electronics = saveCategory("Electronics", "electronics",
                "Smart gadgets, audio gear, and productivity hardware",
                "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80");
        Category workspace = saveCategory("Workspace & Office", "workspace-office",
                "Ergonomic desks, chairs, lighting, and studio essentials",
                "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80");
        Category lifestyle = saveCategory("Lifestyle & Carry", "lifestyle-carry",
                "Minimalist bags, drinkware, and everyday travel gear",
                "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80");
        Category home = saveCategory("Smart Home", "smart-home",
                "Connected home comfort, air quality, and ambient lighting",
                "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80");

        Product p1 = saveProduct("AeroSound Pro ANC Headphones", "SS-ELEC-001",
                "Studio-grade hybrid active noise cancelling wireless headphones with 40-hour battery life and multipoint Bluetooth 5.3.",
                new BigDecimal("189.99"), 35, electronics,
                Set.of("audio", "wireless", "bestseller", "anc"),
                List.of("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"));

        Product p2 = saveProduct("KeyCraft 75% Mechanical Keyboard", "SS-ELEC-002",
                "Hot-swappable aluminum mechanical keyboard with tactile switches, PBT keycaps, and tri-mode wireless connectivity.",
                new BigDecimal("129.00"), 28, electronics,
                Set.of("keyboard", "wireless", "workspace", "tech"),
                List.of("https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80"));

        Product p3 = saveProduct("Lumina Desk Bar LED Light", "SS-WORK-003",
                "Asymmetric monitor light bar with stepless dimming, warm-to-cool color tuning, and zero screen glare.",
                new BigDecimal("54.50"), 42, workspace,
                Set.of("lighting", "desk", "ergonomic"),
                List.of("https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"));

        Product p4 = saveProduct("ErgoLift Aluminum Laptop Stand", "SS-WORK-004",
                "Precision CNC-machined foldable laptop riser supporting 11 to 17-inch notebooks for healthy posture.",
                new BigDecimal("44.99"), 50, workspace,
                Set.of("ergonomic", "desk", "stand", "bestseller"),
                List.of("https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80"));

        Product p5 = saveProduct("Nomad Weatherproof Commuter Pack", "SS-LIFE-005",
                "22L recycled ballistic nylon backpack with padded 16-inch laptop vault and hidden quick-access passport pocket.",
                new BigDecimal("98.00"), 19, lifestyle,
                Set.of("travel", "backpack", "waterproof"),
                List.of("https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"));

        Product p6 = saveProduct("ThermoPure Insulated Flask 750ml", "SS-LIFE-006",
                "Double-wall vacuum stainless steel bottle keeping beverages icy for 24h or steaming hot for 12h.",
                new BigDecimal("29.95"), 8, lifestyle,
                Set.of("bottle", "eco", "everyday"),
                List.of("https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80"));

        Product p7 = saveProduct("AuraSense Smart Air Purifier", "SS-HOME-007",
                "True HEPA H13 compact room purifier with real-time PM2.5 sensor, whisper-quiet night mode, and app control.",
                new BigDecimal("149.00"), 14, home,
                Set.of("smart-home", "air", "wellness"),
                List.of("https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80"));

        Product p8 = saveProduct("Solstice Smart Ambient Lamp", "SS-HOME-008",
                "16-million color frosted glass bedside lamp with sunrise alarm simulation and voice assistant support.",
                new BigDecimal("64.00"), 7, home,
                Set.of("lighting", "smart-home", "decor"),
                List.of("https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80"));

        seedSampleOrder(customer, p1, p4, OrderStatus.DELIVERED, PaymentGateway.STRIPE, "Stripe Visa •••• 4242", "SS-20261201-DEMO01");
        seedSampleOrder(customer, p2, p6, OrderStatus.SHIPPED, PaymentGateway.RAZORPAY, "Razorpay UPI al***@okaxis", "SS-20261215-DEMO02");
    }

    private Category saveCategory(String name, String slug, String desc, String imageUrl) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(desc);
        c.setImageUrl(imageUrl);
        c.setActive(true);
        return categoryRepository.save(c);
    }

    private Product saveProduct(String name, String sku, String desc, BigDecimal price, int stock,
                                Category category, Set<String> tags, List<String> images) {
        Product p = new Product();
        p.setName(name);
        p.setSku(sku);
        p.setDescription(desc);
        p.setPrice(price);
        p.setStockQuantity(stock);
        p.setCategory(category);
        p.setTags(tags);
        p.setImageUrls(images);
        p.setActive(true);
        return productRepository.save(p);
    }

    private void seedSampleOrder(User customer, Product p1, Product p2,
                                 OrderStatus status, PaymentGateway gateway,
                                 String maskedAccount, String orderNumber) {
        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setCustomer(customer);
        order.setStatus(status);
        order.setShippingMethod(ShippingMethod.EXPRESS);
        order.setShippingName(customer.getFullName());
        order.setShippingAddress("742 Evergreen Terrace, Seattle, WA 98101, USA");
        order.setShippingPhone(customer.getPhone());

        OrderItem i1 = new OrderItem();
        i1.setOrder(order);
        i1.setProduct(p1);
        i1.setProductName(p1.getName());
        i1.setProductSku(p1.getSku());
        i1.setProductImageUrl(p1.getImageUrls().get(0));
        i1.setUnitPrice(p1.getPrice());
        i1.setQuantity(1);
        i1.setLineTotal(p1.getPrice());

        OrderItem i2 = new OrderItem();
        i2.setOrder(order);
        i2.setProduct(p2);
        i2.setProductName(p2.getName());
        i2.setProductSku(p2.getSku());
        i2.setProductImageUrl(p2.getImageUrls().get(0));
        i2.setUnitPrice(p2.getPrice());
        i2.setQuantity(1);
        i2.setLineTotal(p2.getPrice());

        order.getItems().add(i1);
        order.getItems().add(i2);

        BigDecimal subtotal = p1.getPrice().add(p2.getPrice());
        BigDecimal shipping = ShippingMethod.EXPRESS.getCost();
        order.setSubtotal(subtotal);
        order.setShippingCost(shipping);
        order.setTotalAmount(subtotal.add(shipping));

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setGateway(gateway);
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setTransactionId((gateway == PaymentGateway.STRIPE ? "pi_seed_" : "pay_rzp_seed_") + orderNumber);
        payment.setGatewayOrderRef("ref_" + orderNumber);
        payment.setAmount(order.getTotalAmount());
        payment.setCurrency("USD");
        payment.setMaskedAccount(maskedAccount);
        payment.setEncryptedDetails(encryptionService.encrypt("seeded-demo|" + orderNumber + "|" + maskedAccount));
        payment.setPaidAt(Instant.now());

        order.setPayment(payment);
        orderRepository.save(order);
    }
}
