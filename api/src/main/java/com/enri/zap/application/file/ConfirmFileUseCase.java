package com.enri.zap.application.file;

import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.entity.ShareToken;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import com.enri.zap.domain.file.repository.ShareTokenRepository;
import com.enri.zap.infrastructure.s3.S3Service;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.model.CompletedPart;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ConfirmFileUseCase {

    private final FileMetadataRepository fileMetadataRepository;
    private final ShareTokenRepository shareTokenRepository;
    private final S3Service s3Service;

    public ConfirmFileUseCase(
            FileMetadataRepository fileMetadataRepository,
            ShareTokenRepository shareTokenRepository,
            S3Service s3Service) {
        this.fileMetadataRepository = fileMetadataRepository;
        this.shareTokenRepository = shareTokenRepository;
        this.s3Service = s3Service;
    }

    public ConfirmResponse execute(String fileId, String uploadId, UUID userId) {
        UUID fileUuid = UUID.fromString(fileId);

        FileMetadata fileMetadata = fileMetadataRepository.findById(fileUuid)
                .orElseThrow(() -> new IllegalArgumentException("File not found"));

        if (!fileMetadata.getUploadedBy().equals(userId)) {
            throw new IllegalArgumentException("File does not belong to user");
        }

        if (fileMetadata.getStatus() != FileMetadata.UploadStatus.PENDING) {
            throw new IllegalArgumentException("File already confirmed or failed");
        }

        // Collect uploaded parts from S3 and complete the multipart upload
        List<CompletedPart> parts = s3Service.listUploadedParts(fileMetadata.getS3Key(), uploadId);
        if (parts.isEmpty()) {
            fileMetadata.markFailed();
            fileMetadataRepository.save(fileMetadata);
            throw new IllegalArgumentException("No parts uploaded for file");
        }
        s3Service.completeMultipartUpload(fileMetadata.getS3Key(), uploadId, parts);

        fileMetadata.markConfirmed();
        fileMetadataRepository.save(fileMetadata);

        if (shareTokenRepository.findByFileId(fileUuid).isEmpty()) {
            String token = UUID.randomUUID().toString().replace("-", "");
            Instant expiresAt = Instant.now().plus(Duration.ofDays(7));
            shareTokenRepository.save(new ShareToken(fileUuid, token, expiresAt));
        }

        return new ConfirmResponse(fileMetadata.getId().toString(), "File confirmed successfully");
    }

    public record ConfirmResponse(String fileId, String message) {}
}
