package com.realestate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.realestate")
public class RealEstateBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(RealEstateBackendApplication.class, args);
    }
}