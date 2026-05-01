package com.enri.zap.infrastructure.persistence;

import com.enri.zap.domain.file.entity.Folder;
import com.enri.zap.domain.file.repository.FolderRepository;
import jakarta.persistence.*;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class FolderRepositoryImpl implements FolderRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional(readOnly = true)
    public Optional<Folder> findById(UUID id) {
        FolderEntity entity = entityManager.find(FolderEntity.class, id);
        return entity != null ? Optional.of(entity.toDomain()) : Optional.empty();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Folder> findAllByCreatedBy(UUID userId) {
        return entityManager
                .createQuery("SELECT f FROM FolderEntity f WHERE f.createdBy = :userId ORDER BY f.name ASC", FolderEntity.class)
                .setParameter("userId", userId)
                .getResultList()
                .stream().map(FolderEntity::toDomain).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByNameAndCreatedBy(String name, UUID userId) {
        Long count = entityManager
                .createQuery("SELECT COUNT(f) FROM FolderEntity f WHERE f.name = :name AND f.createdBy = :userId", Long.class)
                .setParameter("name", name)
                .setParameter("userId", userId)
                .getSingleResult();
        return count > 0;
    }

    @Override
    @Transactional
    public Folder save(Folder folder) {
        FolderEntity entity = new FolderEntity(folder);
        if (folder.getId() != null) {
            entity.setId(folder.getId());
            entity = entityManager.merge(entity);
        } else {
            entityManager.persist(entity);
        }
        return entity.toDomain();
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        FolderEntity entity = entityManager.find(FolderEntity.class, id);
        if (entity != null) {
            entityManager.remove(entity);
        }
    }

    @Entity(name = "FolderEntity")
    @Table(name = "folder")
    public static class FolderEntity {

        @Id
        private UUID id;

        @Column(nullable = false, length = 255)
        private String name;

        @Column(nullable = false)
        private UUID createdBy;

        @Column(nullable = false)
        private Instant createdAt;

        @Column(nullable = false)
        private Instant updatedAt;

        public FolderEntity() {}

        public FolderEntity(Folder folder) {
            this.id = folder.getId();
            this.name = folder.getName();
            this.createdBy = folder.getCreatedBy();
            this.createdAt = folder.getCreatedAt();
            this.updatedAt = folder.getUpdatedAt();
        }

        public UUID getId() { return id; }
        public void setId(UUID id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public UUID getCreatedBy() { return createdBy; }
        public void setCreatedBy(UUID createdBy) { this.createdBy = createdBy; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

        public Folder toDomain() {
            Folder f = new Folder(id, name, createdBy);
            return f;
        }
    }
}