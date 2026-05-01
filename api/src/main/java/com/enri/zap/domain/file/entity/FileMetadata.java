package com.enri.zap.domain.file.entity;

import java.time.Instant;
import java.util.UUID;

public class FileMetadata {

    private UUID id;
    private String fileName;
    private Long fileSize;
    private String contentType;
    private String s3Key;
    private String path;          // relative path inside folder, e.g. "fotos/vacaciones.jpg"
    private UUID folderId;        // UUID shared by all files in a folder, null for standalone files
    private UUID uploadedBy;
    private UploadStatus status;
    private Instant createdAt;
    private Instant updatedAt;

    public enum UploadStatus {
        PENDING, UPLOADED, FAILED, CONFIRMED
    }

    public FileMetadata() {}

    public FileMetadata(UUID id, String fileName, Long fileSize, String contentType,
                      String s3Key, UUID folderId, String path, UUID uploadedBy) {
        this.id = id;
        this.fileName = fileName;
        this.fileSize = fileSize;
        this.contentType = contentType;
        this.s3Key = s3Key;
        this.folderId = folderId;
        this.path = path;
        this.uploadedBy = uploadedBy;
        this.status = UploadStatus.PENDING;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getFileName() { return fileName; }
    public Long getFileSize() { return fileSize; }
    public String getContentType() { return contentType; }
    public String getS3Key() { return s3Key; }
    public String getPath() { return path; }
    public UUID getFolderId() { return folderId; }
    public UUID getUploadedBy() { return uploadedBy; }
    public UploadStatus getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setStatus(UploadStatus status) { this.status = status; }

    public boolean isFolder() { return folderId != null; }

    public void markUploaded() {
        this.status = UploadStatus.UPLOADED;
        this.updatedAt = Instant.now();
    }

    public void markFailed() {
        this.status = UploadStatus.FAILED;
        this.updatedAt = Instant.now();
    }

    public void markConfirmed() {
        this.status = UploadStatus.CONFIRMED;
        this.updatedAt = Instant.now();
    }
}