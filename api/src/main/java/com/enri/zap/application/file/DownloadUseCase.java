package com.enri.zap.application.file;

import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.entity.ShareToken;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import com.enri.zap.domain.file.repository.ShareTokenRepository;
import com.enri.zap.infrastructure.s3.S3Service;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Use case para descargar archivos via token de compartición.
 * Valida el token y retorna URL directa a S3 (sin redirect en backend).
 */
@Service
public class DownloadUseCase {

    private final ShareTokenRepository shareTokenRepository;
    private final FileMetadataRepository fileMetadataRepository;
    private final S3Service s3Service;

    public DownloadUseCase(
            ShareTokenRepository shareTokenRepository,
            FileMetadataRepository fileMetadataRepository,
            S3Service s3Service) {
        this.shareTokenRepository = shareTokenRepository;
        this.fileMetadataRepository = fileMetadataRepository;
        this.s3Service = s3Service;
    }

    public DownloadResponse execute(String token) {
        // Find token
        ShareToken shareToken = shareTokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Token not found"));

        // Validate expiration
        if (!shareToken.isValid()) {
            throw new IllegalArgumentException("Token has expired");
        }

        // Validate download limit
        if (shareToken.isDownloadLimitReached()) {
            throw new IllegalArgumentException("Token has expired: download limit reached");
        }

        // Increment download count
        shareToken.incrementDownloads();
        shareTokenRepository.save(shareToken);

        // Find associated file
        UUID fileId = shareToken.getFileId();
        FileMetadata fileMetadata = fileMetadataRepository.findById(fileId)
                .orElseThrow(() -> new IllegalArgumentException("File not found"));

        // Generate fresh pre-signed download URL (expires in 10 minutes)
        String downloadUrl = s3Service.generatePresignedDownloadUrl(fileMetadata.getS3Key(), 10);

        return new DownloadResponse(
                fileMetadata.getFileName(),
                fileMetadata.getContentType(),
                fileMetadata.getFileSize(),
                downloadUrl
        );
    }

    public record DownloadResponse(
            String fileName,
            String contentType,
            Long fileSize,
            String downloadUrl
    ) {}
}