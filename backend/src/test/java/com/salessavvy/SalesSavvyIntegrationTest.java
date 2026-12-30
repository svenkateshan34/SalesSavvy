package com.salessavvy;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SalesSavvyIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testEndpointReturnsExpectedMessage() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/test"))
                .andExpect(status().isOk())
                .andExpect(content().string("SalesSavvy Backend Running Successfully!"));

        mockMvc.perform(get("/api/realtime/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.realtime").value("SSE"));
    }

    @Test
    void separateLoginsAndRoleIsolation() throws Exception {
        // Admin cannot sign in via customer login
        mockMvc.perform(post("/api/auth/customer/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@salessavvy.com","password":"Admin@123"}
                                """))
                .andExpect(status().isForbidden());

        // Customer cannot sign in via admin login
        mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"customer@salessavvy.com","password":"Customer@123"}
                                """))
                .andExpect(status().isForbidden());

        // Customer login succeeds
        MvcResult customerRes = mockMvc.perform(post("/api/auth/customer/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"customer@salessavvy.com","password":"Customer@123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andReturn();

        String customerToken = objectMapper.readTree(customerRes.getResponse().getContentAsString())
                .get("token").asText();

        // Customer cannot access admin reports
        mockMvc.perform(get("/api/admin/reports/sales")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // Admin login succeeds and can view reports
        MvcResult adminRes = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@salessavvy.com","password":"Admin@123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();

        String adminToken = objectMapper.readTree(adminRes.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/admin/reports/sales")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders", greaterThanOrEqualTo(2)));
    }

    @Test
    void fullCustomerCheckoutAndAdminApprovalFlow() throws Exception {
        // Register new customer
        MvcResult regRes = mockMvc.perform(post("/api/auth/customer/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Taylor Shopper",
                                  "email": "taylor@example.com",
                                  "password": "Password@123",
                                  "phone": "+1-555-9988",
                                  "address": "100 Market St",
                                  "city": "San Francisco",
                                  "state": "CA",
                                  "postalCode": "94105",
                                  "country": "USA"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message", containsString("Registration successful")))
                .andReturn();

        String customerToken = objectMapper.readTree(regRes.getResponse().getContentAsString())
                .get("token").asText();

        // Browse catalog
        MvcResult catalogRes = mockMvc.perform(get("/api/catalog/products")
                        .param("query", "Headphones"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andReturn();

        JsonNode firstProduct = objectMapper.readTree(catalogRes.getResponse().getContentAsString()).get(0);
        long productId = firstProduct.get("id").asLong();

        // Add to cart
        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":" + productId + ",\"quantity\":2}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2));

        // Place order
        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "shippingMethod": "STANDARD",
                                  "shippingName": "Taylor Shopper",
                                  "shippingAddress": "100 Market St, San Francisco, CA 94105",
                                  "shippingPhone": "+1-555-9988"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        long orderId = objectMapper.readTree(orderRes.getResponse().getContentAsString()).get("id").asLong();

        // Process payment via Stripe
        mockMvc.perform(post("/api/payments/charge")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "orderId": %d,
                                  "gateway": "STRIPE",
                                  "cardLast4": "4242",
                                  "paymentMethodLabel": "Visa"
                                }
                                """.formatted(orderId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.gateway").value("STRIPE"))
                .andExpect(jsonPath("$.transactionId", startsWith("pi_")));

        // Admin approves order
        MvcResult adminRes = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@salessavvy.com","password":"Admin@123"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(patch("/api/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }
}
