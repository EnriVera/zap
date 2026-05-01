package com.enri.zap.domain.file.repository;

import com.enri.zap.domain.file.entity.FileMetadata;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FileMetadataRepository {
    Optional<FileMetadata> findById(UUID id);
    Optional<FileMetadata> findByS3Key(String s3Key);
    List<FileMetadata> findAllByUploadedBy(UUID userId);
    List<FileMetadata> findAllById(List<UUID> ids);
    FileMetadata save(FileMetadata fileMetadata);
    void delete(UUID id);
}