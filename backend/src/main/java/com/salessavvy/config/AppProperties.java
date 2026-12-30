package com.salessavvy.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Strongly typed configuration properties for JWT, encryption, CORS, uploads, and payment gateways.
 */
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private final Jwt jwt = new Jwt();
    private final Encryption encryption = new Encryption();
    private final Cors cors = new Cors();
    private final Upload upload = new Upload();
    private final Mail mail = new Mail();
    private final Payments payments = new Payments();

    public Jwt getJwt() { return jwt; }
    public Encryption getEncryption() { return encryption; }
    public Cors getCors() { return cors; }
    public Upload getUpload() { return upload; }
    public Mail getMail() { return mail; }
    public Payments getPayments() { return payments; }

    public static class Jwt {
        private String secret;
        private long expirationMs = 86400000L;

        public String getSecret() { return secret; }
        public void setSecret(String secret) { this.secret = secret; }
        public long getExpirationMs() { return expirationMs; }
        public void setExpirationMs(long expirationMs) { this.expirationMs = expirationMs; }
    }

    public static class Encryption {
        private String secret;

        public String getSecret() { return secret; }
        public void setSecret(String secret) { this.secret = secret; }
    }

    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:5173");

        public List<String> getAllowedOrigins() { return allowedOrigins; }
        public void setAllowedOrigins(List<String> allowedOrigins) { this.allowedOrigins = allowedOrigins; }
    }

    public static class Upload {
        private String dir = "uploads";

        public String getDir() { return dir; }
        public void setDir(String dir) { this.dir = dir; }
    }

    public static class Mail {
        private boolean enabled = false;
        private String from = "noreply@salessavvy.com";

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getFrom() { return from; }
        public void setFrom(String from) { this.from = from; }
    }

    public static class Payments {
        private final Razorpay razorpay = new Razorpay();
        private final PayPal paypal = new PayPal();
        private final Stripe stripe = new Stripe();

        public Razorpay getRazorpay() { return razorpay; }
        public PayPal getPaypal() { return paypal; }
        public Stripe getStripe() { return stripe; }

        public static class Razorpay {
            private String keyId;
            private String keySecret;

            public String getKeyId() { return keyId; }
            public void setKeyId(String keyId) { this.keyId = keyId; }
            public String getKeySecret() { return keySecret; }
            public void setKeySecret(String keySecret) { this.keySecret = keySecret; }
        }

        public static class PayPal {
            private String clientId;
            private String clientSecret;
            private boolean sandbox = true;

            public String getClientId() { return clientId; }
            public void setClientId(String clientId) { this.clientId = clientId; }
            public String getClientSecret() { return clientSecret; }
            public void setClientSecret(String clientSecret) { this.clientSecret = clientSecret; }
            public boolean isSandbox() { return sandbox; }
            public void setSandbox(boolean sandbox) { this.sandbox = sandbox; }
        }

        public static class Stripe {
            private String secretKey;
            private String publishableKey;

            public String getSecretKey() { return secretKey; }
            public void setSecretKey(String secretKey) { this.secretKey = secretKey; }
            public String getPublishableKey() { return publishableKey; }
            public void setPublishableKey(String publishableKey) { this.publishableKey = publishableKey; }
        }
    }
}
