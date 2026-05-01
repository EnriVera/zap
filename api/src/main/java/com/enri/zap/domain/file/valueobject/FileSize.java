package com.enri.zap.domain.file.valueobject;

import java.util.UUID;

public record FileSize(long bytes) {

    private static final long MAX_FILE_SIZE = 1024L * 1024 * 1024; // 1GB

    public FileSize {
        if (bytes < 0) {
            throw new IllegalArgumentException("File size cannot be negative");
        }
    }

    public void validate() {
        if (bytes > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File too large. Max: " + MAX_FILE_SIZE + " bytes");
        }
    }

    public long bytes() { return bytes; }
    public boolean isEmpty() { return bytes == 0; }
}