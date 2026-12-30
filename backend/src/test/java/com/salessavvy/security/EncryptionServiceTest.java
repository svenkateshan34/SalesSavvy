package com.salessavvy.security;

import com.salessavvy.config.AppProperties;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class EncryptionServiceTest {

    @Test
    void encryptAndDecryptRoundTrip() {
        AppProperties props = new AppProperties();
        props.getEncryption().setSecret("TestSecretKeyForAesGcm2026!");
        EncryptionService service = new EncryptionService(props);

        String original = "gateway=STRIPE|order=SS-001|last4=4242";
        String encrypted = service.encrypt(original);

        assertNotNull(encrypted);
        assertNotEquals(original, encrypted);
        assertEquals(original, service.decrypt(encrypted));
    }
}
