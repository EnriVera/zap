package com.enri.zap.application.file.dto;

public record UploadRequest(String fileName, Long fileSize, String contentType, String folderId) {}