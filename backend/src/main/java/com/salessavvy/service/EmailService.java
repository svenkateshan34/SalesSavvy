package com.salessavvy.service;

import com.salessavvy.config.AppProperties;
import com.salessavvy.entity.User;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

/**
 * Sends transactional notifications (such as registration welcome emails) via SMTP when enabled,
 * falling back to structured audit logging when SMTP credentials are not configured.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final AppProperties appProperties;
    private final String mailHost;

    public EmailService(ObjectProvider<JavaMailSender> mailSenderProvider,
                        AppProperties appProperties,
                        @Value("${spring.mail.host:}") String mailHost) {
        this.mailSenderProvider = mailSenderProvider;
        this.appProperties = appProperties;
        this.mailHost = mailHost;
    }

    public boolean sendRegistrationWelcomeEmail(User user) {
        String subject = "Welcome to SalesSavvy — Registration Successful!";
        String htmlBody = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
                  <h2 style="color: #111827; margin-top: 0;">Welcome to SalesSavvy, %s!</h2>
                  <p style="color: #374151; line-height: 1.6;">
                    Thank you for registering with <strong>SalesSavvy</strong>. Your customer account has been created successfully.
                  </p>
                  <div style="background: #f8fafc; padding: 14px 16px; border-radius: 8px; margin: 16px 0;">
                    <p style="margin: 0; color: #111827;"><strong>Registered Email:</strong> %s</p>
                  </div>
                  <p style="color: #374151; line-height: 1.6;">
                    You can now browse products, manage your shopping bag, place orders with fast shipping options,
                    and pay securely via Stripe, Razorpay, or PayPal.
                  </p>
                  <p style="color: #6b7280; font-size: 13px; margin-top: 24px;">
                    — The SalesSavvy Team
                  </p>
                </div>
                """.formatted(escapeHtml(user.getFullName()), escapeHtml(user.getEmail()));

        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (appProperties.getMail().isEnabled() && sender != null && mailHost != null && !mailHost.isBlank()) {
            try {
                MimeMessage mimeMessage = sender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, StandardCharsets.UTF_8.name());
                helper.setFrom(appProperties.getMail().getFrom());
                helper.setTo(user.getEmail());
                helper.setSubject(subject);
                helper.setText(htmlBody, true);
                sender.send(mimeMessage);
                log.info("Welcome email sent to {}", user.getEmail());
                return true;
            } catch (Exception ex) {
                log.warn("Failed to send SMTP welcome email to {}: {}", user.getEmail(), ex.getMessage());
                return false;
            }
        }

        log.info("[MAIL PREVIEW] Registration welcome email queued for {} ({}) | Subject: {}",
                user.getFullName(), user.getEmail(), subject);
        return false;
    }

    private String escapeHtml(String input) {
        if (input == null) return "";
        return input
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
