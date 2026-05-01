package com.enri.zap.infrastructure.persistence;

import com.enri.zap.domain.file.entity.ShareToken;
import com.enri.zap.domain.file.repository.ShareTokenRepository;
import jakarta.persistence.*;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ShareTokenRepositoryImpl implements ShareTokenRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional(readOnly = true)
    public Optional<ShareToken> findByToken(String token) {
        List<ShareTokenEntity> results = entityManager
                .createQuery("SELECT s FROM ShareTokenEntity s WHERE s.token = :token", ShareTokenEntity.class)
                .setParameter("token", token)
                .getResultList();
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0).toDomain());
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<ShareToken> findByFileId(UUID fileId) {
        List<ShareTokenEntity> results = entityManager
                .createQuery("SELECT s FROM ShareTokenEntity s WHERE s.fileId = :fileId", ShareTokenEntity.class)
                .setParameter("fileId", fileId)
                .getResultList();
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0).toDomain());
    }

    @Override
    @Transactional
    public ShareToken save(ShareToken shareToken) {
        ShareTokenEntity entity = new ShareTokenEntity(shareToken);
        if (shareToken.getId() != null) {
            entity.setId(shareToken.getId());
            entity = entityManager.merge(entity);
        } else {
            entityManager.persist(entity);
        }
        return entity.toDomain();
    }

    @Override
    @Transactional
    public void delete(ShareToken shareToken) {
        ShareTokenEntity entity = entityManager.getReference(ShareTokenEntity.class, shareToken.getId());
        entityManager.remove(entity);
    }

    @Override
    @Transactional
    public List<ShareToken> findAllExpired(Instant before) {
        return entityManager
                .createQuery("SELECT s FROM ShareTokenEntity s WHERE s.expiresAt < :before", ShareTokenEntity.class)
                .setParameter("before", before)
                .getResultList()
                .stream()
                .map(e -> {
                    ShareToken st = new ShareToken(e.fileId, e.token, e.expiresAt);
                    st.setId(e.id);
                    st.setDownloadsCount(e.downloadsCount);
                    return st;
                })
                .toList();
    }

    @Entity(name = "ShareTokenEntity")
    @Table(name = "share_token")
    public static class ShareTokenEntity {

        @Id
        private UUID id;

        @Column(nullable = false)
        private UUID fileId;

        @Column(nullable = false, unique = true)
        private String token;

        @Column(nullable = false)
        private java.time.Instant expiresAt;

        @Column(nullable = false)
        private java.time.Instant createdAt;

        @Column(nullable = false)
        private int downloadsCount = 0;

        public ShareTokenEntity() {}

        public ShareTokenEntity(ShareToken shareToken) {
            this.id = shareToken.getId();
            this.fileId = shareToken.getFileId();
            this.token = shareToken.getToken();
            this.expiresAt = shareToken.getExpiresAt();
            this.createdAt = shareToken.getCreatedAt();
            this.downloadsCount = shareToken.getDownloadsCount();
        }

        public UUID getId() { return id; }
        public void setId(UUID id) { this.id = id; }
        public UUID getFileId() { return fileId; }
        public void setFileId(UUID fileId) { this.fileId = fileId; }
        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public java.time.Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(java.time.Instant expiresAt) { this.expiresAt = expiresAt; }
        public java.time.Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(java.time.Instant createdAt) { this.createdAt = createdAt; }
        public int getDownloadsCount() { return downloadsCount; }
        public void setDownloadsCount(int downloadsCount) { this.downloadsCount = downloadsCount; }

        public ShareToken toDomain() {
            ShareToken st = new ShareToken(fileId, token, expiresAt);
            st.setId(id);
            st.setDownloadsCount(downloadsCount);
            return st;
        }
    }
}