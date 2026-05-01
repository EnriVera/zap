package com.enri.zap.domain.file.entity;

import java.time.Instant;
import java.util.UUID;

public class Folder {

    private UUID id;
    private String name;
    private UUID createdBy;
    private Instant createdAt;
    private Instant updatedAt;

    public Folder() {}

    public Folder(UUID id, String name, UUID createdBy) {
        this.id = id;
        this.name = name;
        this.createdBy = createdBy;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getName() { return name; }
    public UUID getCreatedBy() { return createdBy; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setName(String name) {
        this.name = name;
        this.updatedAt = Instant.now();
    }
}