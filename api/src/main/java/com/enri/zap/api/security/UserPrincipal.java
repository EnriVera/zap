package com.enri.zap.api.security;

import java.util.UUID;

public record UserPrincipal(UUID userId, String username) {}