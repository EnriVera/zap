package com.enri.zap.application.auth.dto;

public record LoginResponse(String token, String username, long expiresIn) {}