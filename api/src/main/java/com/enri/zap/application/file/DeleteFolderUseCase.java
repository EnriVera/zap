package com.enri.zap.application.file;

import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.entity.Folder;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import com.enri.zap.domain.file.repository.FolderRepository;
import com.enri.zap.infrastructure.s3.S3Service;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class DeleteFolderUseCase {

    private final FolderRepository folderRepository;
    private final FileMetadataRepository fileMetadataRepository;
    private final S3Service s3Service;

    public DeleteFolderUseCase(
            FolderRepository folderRepository,
            FileMetadataRepository fileMetadataRepository,
            S3Service s3Service) {
        this.folderRepository = folderRepository;
        this.fileMetadataRepository = fileMetadataRepository;
        this.s3Service = s3Service;
    }

    public void execute(String folderId, UUID userId) {
        UUID id = UUID.fromString(folderId);

        // Find folder
        Folder folder = folderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Carpeta no encontrada"));

        // Verify ownership
        if (!folder.getCreatedBy().equals(userId)) {
            throw new IllegalArgumentException("No tienes permisos sobre esta carpeta");
        }

        // Get all files in folder
        var files = fileMetadataRepository.findAllByUploadedBy(userId).stream()
                .filter(f -> f.getFolderId() != null && f.getFolderId().equals(id))
                .toList();

        // Delete files from S3 and DB
        for (FileMetadata file : files) {
            s3Service.deleteFile(file.getS3Key());
            fileMetadataRepository.delete(file.getId());
        }

        // Delete folder
        folderRepository.delete(id);
    }
}