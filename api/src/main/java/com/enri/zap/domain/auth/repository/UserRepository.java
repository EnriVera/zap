package com.enri.zap.domain.auth.repository;

import com.enri.zap.domain.auth.entity.User;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository {
    Optional<User> findById(UUID id);
    Optional<User> findByEmail(String email);
    User save(User user);
    boolean existsByEmail(String email);
}