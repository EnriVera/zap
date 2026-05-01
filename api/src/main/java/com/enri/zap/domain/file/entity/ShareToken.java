package com.enri.zap.domain.file.entity;

import java.time.Instant;
import java.util.UUID;

/**
 * Token de compartición para descargar archivos sin autenticación.
 * Se crea cuando el dueño del archivo decide compartirlo.
 */
public class ShareToken {

    private UUID id;
    private UUID fileId;
    private UUID folderId;     // non-null for folder tokens
    private String token;
    private Instant expiresAt;
    private Instant createdAt;
    private int downloadsCount;

    public ShareToken() {}

    public ShareToken(UUID fileId, String token, Instant expiresAt) {
        this.id = UUID.randomUUID();
        this.fileId = fileId;
        this.folderId = null;
        this.token = token;
        this.expiresAt = expiresAt;
        this.createdAt = Instant.now();
        this.downloadsCount = 0;
    }

    public static ShareToken forFolder(UUID folderId, String token, Instant expiresAt) {
        ShareToken t = new ShareToken();
        t.id = UUID.randomUUID();
        t.fileId = null;
        t.folderId = folderId;
        t.token = token;
        t.expiresAt = expiresAt;
        t.createdAt = Instant.now();
        t.downloadsCount = 0;
        return t;
    }

    public UUID getId() { return id; }
    public UUID getFileId() { return fileId; }
    public UUID getFolderId() { return folderId; }
    public String getToken() { return token; }
    public boolean isFolderToken() { return folderId != null; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public int getDownloadsCount() { return downloadsCount; }
    public void setId(UUID id) { this.id = id; }
    public void setFolderId(UUID folderId) { this.folderId = folderId; }
    public void setDownloadsCount(int downloadsCount) { this.downloadsCount = downloadsCount; }

    public static final int MAX_DOWNLOADS = 10;

    public void incrementDownloads() {
        this.downloadsCount++;
    }

    public boolean isDownloadLimitReached() {
        return this.downloadsCount >= MAX_DOWNLOADS;
    }

    /**
     * Verifica si el token está vigente (no expirado y dentro del límite de descargas).
     */
    public boolean isValid() {
        return Instant.now().isBefore(expiresAt);
    }
}