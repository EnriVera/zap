package com.enri.zap.domain.auth.entity;

import java.time.Instant;
import java.util.UUID;

public class User {

    private UUID id;
    private String email;
    private boolean emailVerified;
    private String verificationCode;
    private Instant verificationCodeExpiresAt;
    private Instant createdAt;
    private Instant updatedAt;

    public User() {}

    public User(UUID id, String email) {
        this.id = id;
        this.email = email;
        this.emailVerified = false;
        this.verificationCode = null;
        this.verificationCodeExpiresAt = null;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public boolean isEmailVerified() { return emailVerified; }
    public String getVerificationCode() { return verificationCode; }
    public Instant getVerificationCodeExpiresAt() { return verificationCodeExpiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setVerificationCode(String code, Instant expiresAt) {
        this.verificationCode = code;
        this.verificationCodeExpiresAt = expiresAt;
        this.updatedAt = Instant.now();
    }

    public void clearVerificationCode() {
        this.verificationCode = null;
        this.verificationCodeExpiresAt = null;
        this.updatedAt = Instant.now();
    }

    public void markEmailVerified() {
        this.emailVerified = true;
        this.verificationCode = null;
        this.verificationCodeExpiresAt = null;
        this.updatedAt = Instant.now();
    }

public boolean isVerificationCodeValid(String code) {
        if (verificationCode != null && verificationCodeExpiresAt != null) {
            return verificationCode. equals(code) && Instant. now().isBefore(verificationCodeExpiresAt);
}
        return false;
    }
}