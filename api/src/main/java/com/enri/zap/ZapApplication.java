package com.enri.zap;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;

import java.util.HashMap;
import java.util.Map;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableAsync
@EnableScheduling
public class ZapApplication {

    public static void main(String[] args) {
        loadDotenv();
        SpringApplication.run(ZapApplication.class, args);
    }

    private static void loadDotenv() {
        try {
            Dotenv dotenv = Dotenv.configure()
                    .ignoreIfMissing()
                    .load();

            Map<String, String> env = new HashMap<>();
            dotenv.entries().forEach(entry ->
                    env.put(entry.getKey(), entry.getValue())
            );

            env.forEach(System::setProperty);

            System.out.println("✓ Loaded " + env.size() + " vars from .env");

        } catch (Exception e) {
            System.err.println("Warning: .env not loaded: " + e.getMessage());
        }
    }
}