package com.enri.zap.infrastructure.persistence;

import com.enri.zap.domain.auth.entity.User;
import com.enri.zap.domain.auth.repository.UserRepository;
import jakarta.persistence.*;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class UserRepositoryImpl implements UserRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional(readOnly = true)
    public Optional<User> findById(UUID id) {
        UserEntity entity = entityManager.find(UserEntity.class, id);
        return entity != null ? Optional.of(entity.toDomain()) : Optional.empty();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        List<UserEntity> results = entityManager
                .createQuery("SELECT u FROM UserEntity u WHERE u.email = :email", UserEntity.class)
                .setParameter("email", email)
                .getResultList();
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0).toDomain());
    }

    @Override
    @Transactional
    public User save(User user) {
        UserEntity entity = new UserEntity(user);
        if (user.getId() != null) {
            entity.setId(user.getId());
            entity = entityManager.merge(entity);
        } else {
            entityManager.persist(entity);
        }
        return entity.toDomain();
    }

    @Override
    public boolean existsByEmail(String email) {
        Query query = entityManager
                .createQuery("SELECT COUNT(u) FROM UserEntity u WHERE u.email = :email")
                .setParameter("email", email);
        return (Long) query.getSingleResult() > 0;
    }

    @Entity(name = "UserEntity")
    @Table(name = "users")
    public static class UserEntity {

        @Id
        private UUID id;

        @Column(unique = true, nullable = false)
        private String email;

        @Column(nullable = false)
        private boolean emailVerified;

        private String verificationCode;

        private Instant verificationCodeExpiresAt;

        @Column(nullable = false)
        private Instant createdAt;

        @Column(nullable = false)
        private Instant updatedAt;

        public UserEntity() {}

        public UserEntity(User user) {
            this.id = user.getId();
            this.email = user.getEmail();
            this.emailVerified = user.isEmailVerified();
            this.verificationCode = user.getVerificationCode();
            this.verificationCodeExpiresAt = user.getVerificationCodeExpiresAt();
            this.createdAt = user.getCreatedAt();
            this.updatedAt = user.getUpdatedAt();
        }

        public UUID getId() { return id; }
        public void setId(UUID id) { this.id = id; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public boolean isEmailVerified() { return emailVerified; }
        public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
        public String getVerificationCode() { return verificationCode; }
        public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }
        public Instant getVerificationCodeExpiresAt() { return verificationCodeExpiresAt; }
        public void setVerificationCodeExpiresAt(Instant verificationCodeExpiresAt) { this.verificationCodeExpiresAt = verificationCodeExpiresAt; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

        public User toDomain() {
            User user = new User(id, email);
            if (emailVerified) user.markEmailVerified();
            if (verificationCode != null) user.setVerificationCode(verificationCode, verificationCodeExpiresAt);
            return user;
        }
    }
}