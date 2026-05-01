package com.enri.zap.application.file.dto;

import java.util.List;

public record UploadResponse(String fileId, String uploadId, List<String> partUrls) {}
