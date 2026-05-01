package com.enri.zap.application.file;

import com.enri.zap.application.file.dto.UploadRequest;
import com.enri.zap.application.file.dto.UploadResponse;
import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import com.enri.zap.domain.file.repository.FolderRepository;
import com.enri.zap.domain.file.valueobject.ContentType;
import com.enri.zap.domain.file.valueobject.FileSize;
import com.enri.zap.infrastructure.s3.S3Service;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class UploadFileUseCase {

    private static final long PART_SIZE = 10L * 1024 * 1024; // 10MB per part

    private final FileMetadataRepository fileMetadataRepository;
    private final FolderRepository folderRepository;
    private final S3Service s3Service;

    public UploadFileUseCase(
            FileMetadataRepository fileMetadataRepository,
            FolderRepository folderRepository,
            S3Service s3Service) {
        this.fileMetadataRepository = fileMetadataRepository;
        this.folderRepository = folderRepository;
        this.s3Service = s3Service;
    }

    public UploadResponse execute(UploadRequest request, UUID userId) {
        if (request.fileName() == null || request.fileName().isBlank()) {
            throw new IllegalArgumentException("File name is required");
        }

        FileSize fileSize = new FileSize(request.fileSize());
        fileSize.validate();

        ContentType contentType = new ContentType(request.contentType());
        contentType.validate();

        // Validate folderId if provided
        UUID folderId = null;
        if (request.folderId() != null && !request.folderId().isBlank()) {
            folderId = UUID.fromString(request.folderId());
            // Verify folder exists and belongs to user
            var folder = folderRepository.findById(folderId)
                    .orElseThrow(() -> new IllegalArgumentException("Carpeta no encontrada"));
            if (!folder.getCreatedBy().equals(userId)) {
                throw new IllegalArgumentException("No tienes permisos sobre esta carpeta");
            }
        }

        UUID fileId = UUID.randomUUID();
        
        // Build S3 key with folder path if applicable
        String s3Key;
        if (folderId != null) {
            s3Key = "uploads/" + userId + "/" + folderId + "/" + fileId + "/" + request.fileName();
        } else {
            s3Key = "uploads/" + userId + "/" + fileId + "/" + request.fileName();
        }

        FileMetadata fileMetadata = new FileMetadata(
                fileId,
                request.fileName(),
                fileSize.bytes(),
                contentType.value(),
                s3Key,
                folderId,
                request.fileName(), // path inside folder
                userId
        );

        fileMetadataRepository.save(fileMetadata);

        String uploadId = s3Service.initiateMultipartUpload(s3Key, contentType.value());

        int partCount = (int) Math.ceil((double) request.fileSize() / PART_SIZE);
        List<String> partUrls = new ArrayList<>();
        for (int i = 1; i <= partCount; i++) {
            partUrls.add(s3Service.generatePresignedPartUrl(s3Key, uploadId, i));
        }

        return new UploadResponse(fileId.toString(), uploadId, partUrls);
    }
}