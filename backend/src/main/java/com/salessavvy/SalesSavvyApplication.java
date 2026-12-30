package com.salessavvy;

import com.salessavvy.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties(AppProperties.class)
public class SalesSavvyApplication {

    public static void main(String[] args) {
        SpringApplication.run(SalesSavvyApplication.class, args);
    }
}
