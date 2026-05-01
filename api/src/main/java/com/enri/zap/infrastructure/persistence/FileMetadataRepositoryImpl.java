package com.enri.zap.infrastructure.persistence;

import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import jakarta.persistence.*;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class FileMetadataRepositoryImpl implements FileMetadataRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional(readOnly = true)
    public Optional<FileMetadata> findById(UUID id) {
        FileMetadataEntity entity = entityManager.find(FileMetadataEntity.class, id);
        return entity != null ? Optional.of(entity.toDomain()) : Optional.empty();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<FileMetadata> findByS3Key(String s3Key) {
        List<FileMetadataEntity> results = entityManager
                .createQuery("SELECT f FROM FileMetadataEntity f WHERE f.s3Key = :s3Key", FileMetadataEntity.class)
                .setParameter("s3Key", s3Key)
                .getResultList();
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0).toDomain());
    }

    @Override
    @Transactional(readOnly = true)
    public List<FileMetadata> findAllByUploadedBy(UUID userId) {
        return entityManager
                .createQuery("SELECT f FROM FileMetadataEntity f WHERE f.uploadedBy = :userId ORDER BY f.createdAt DESC", FileMetadataEntity.class)
                .setParameter("userId", userId)
                .getResultList()
                .stream().map(FileMetadataEntity::toDomain).toList();
    }

    @Override
    @Transactional
    public FileMetadata save(FileMetadata fileMetadata) {
        FileMetadataEntity entity = new FileMetadataEntity(fileMetadata);
        if (fileMetadata.getId() != null) {
            entity.setId(fileMetadata.getId());
            entity = entityManager.merge(entity);
        } else {
            entityManager.persist(entity);
        }
        return entity.toDomain();
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        FileMetadataEntity entity = entityManager.find(FileMetadataEntity.class, id);
        if (entity != null) {
            entityManager.remove(entity);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<FileMetadata> findAllById(List<UUID> ids) {
        return entityManager
                .createQuery("SELECT f FROM FileMetadataEntity f WHERE f.id IN :ids", FileMetadataEntity.class)
                .setParameter("ids", ids)
                .getResultList()
                .stream()
                .map(FileMetadataEntity::toDomain)
                .toList();
    }

    @Entity(name = "FileMetadataEntity")
    @Table(name = "file_metadata")
    public static class FileMetadataEntity {

        @Id
        private UUID id;

        @Column(nullable = false)
        private String fileName;

        @Column(nullable = false)
        private Long fileSize;

        @Column(nullable = false)
        private String contentType;

        @Column(nullable = false)
        private String s3Key;

        private UUID folderId;

        private String path;

        @Column(nullable = false)
        private UUID uploadedBy;

        @Enumerated(EnumType.STRING)
        @Column(nullable = false)
        private FileMetadata.UploadStatus status;

        @Column(nullable = false)
        private Instant createdAt;

        @Column(nullable = false)
        private Instant updatedAt;

        public FileMetadataEntity() {}

        public FileMetadataEntity(FileMetadata fileMetadata) {
            this.id = fileMetadata.getId();
            this.fileName = fileMetadata.getFileName();
            this.fileSize = fileMetadata.getFileSize();
            this.contentType = fileMetadata.getContentType();
            this.s3Key = fileMetadata.getS3Key();
            this.folderId = fileMetadata.getFolderId();
            this.path = fileMetadata.getPath();
            this.uploadedBy = fileMetadata.getUploadedBy();
            this.status = fileMetadata.getStatus();
            this.createdAt = fileMetadata.getCreatedAt();
            this.updatedAt = fileMetadata.getUpdatedAt();
        }

        public UUID getId() { return id; }
        public void setId(UUID id) { this.id = id; }
        public String getFileName() { return fileName; }
        public void setFileName(String fileName) { this.fileName = fileName; }
        public Long getFileSize() { return fileSize; }
        public void setFileSize(Long fileSize) { this.fileSize = fileSize; }
        public String getContentType() { return contentType; }
        public void setContentType(String contentType) { this.contentType = contentType; }
        public String getS3Key() { return s3Key; }
        public void setS3Key(String s3Key) { this.s3Key = s3Key; }
        public UUID getFolderId() { return folderId; }
        public void setFolderId(UUID folderId) { this.folderId = folderId; }
        public String getPath() { return path; }
        public void setPath(String path) { this.path = path; }
        public UUID getUploadedBy() { return uploadedBy; }
        public void setUploadedBy(UUID uploadedBy) { this.uploadedBy = uploadedBy; }
        public FileMetadata.UploadStatus getStatus() { return status; }
        public void setStatus(FileMetadata.UploadStatus status) { this.status = status; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

        public FileMetadata toDomain() {
            FileMetadata fm = new FileMetadata(
                    id, fileName, fileSize, contentType, s3Key, folderId, path, uploadedBy
            );
            fm.setStatus(status);
            return fm;
        }
    }
}