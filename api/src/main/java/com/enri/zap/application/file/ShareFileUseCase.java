package com.enri.zap.application.file;

import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.entity.ShareToken;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import com.enri.zap.domain.file.repository.ShareTokenRepository;
import com.enri.zap.infrastructure.s3.S3Service;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Service
public class ShareFileUseCase {

    private final FileMetadataRepository fileMetadataRepository;
    private final ShareTokenRepository shareTokenRepository;
    private final S3Service s3Service;

    public ShareFileUseCase(
            FileMetadataRepository fileMetadataRepository,
            ShareTokenRepository shareTokenRepository,
            S3Service s3Service) {
        this.fileMetadataRepository = fileMetadataRepository;
        this.shareTokenRepository = shareTokenRepository;
        this.s3Service = s3Service;
    }

    public ShareResponse execute(String fileId, int expiresInDays, UUID userId) {
        UUID fileUuid = UUID.fromString(fileId);

        // Find file and verify ownership
        FileMetadata fileMetadata = fileMetadataRepository.findById(fileUuid)
                .orElseThrow(() -> new IllegalArgumentException("File not found"));

        if (!fileMetadata.getUploadedBy().equals(userId)) {
            throw new IllegalArgumentException("File does not belong to user");
        }

        if (fileMetadata.getStatus() != FileMetadata.UploadStatus.CONFIRMED) {
            throw new IllegalArgumentException("File must be confirmed before sharing");
        }

        // Check if token already exists for this file
        ShareToken existingToken = shareTokenRepository.findByFileId(fileUuid).orElse(null);

        Instant expiresAt;
        String token;

        if (existingToken != null && existingToken.isValid()) {
            // Reuse existing valid token
            expiresAt = existingToken.getExpiresAt();
            token = existingToken.getToken();
        } else {
            // Create new token
            if (existingToken != null) {
                // Delete expired token
                shareTokenRepository.delete(existingToken);
            }

            expiresAt = Instant.now().plus(Duration.ofDays(expiresInDays));
            token = generateToken();

            ShareToken shareToken = new ShareToken(fileUuid, token, expiresAt);
            shareTokenRepository.save(shareToken);
        }

        // Generate pre-signed download URL (expires in 1 hour for the download itself)
        String downloadUrl = s3Service.generatePresignedDownloadUrl(fileMetadata.getS3Key(), 60);

        return new ShareResponse(
                fileMetadata.getFileName(),
                downloadUrl,
                token,
                expiresAt.toString()
        );
    }

    private String generateToken() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    public record ShareResponse(
            String fileName,
            String downloadUrl,
            String token,
            String expiresAt
    ) {}
}