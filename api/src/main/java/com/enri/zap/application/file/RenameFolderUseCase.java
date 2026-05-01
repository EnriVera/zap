package com.enri.zap.application.file;

import com.enri.zap.application.file.dto.RenameFolderRequest;
import com.enri.zap.domain.file.entity.Folder;
import com.enri.zap.domain.file.repository.FolderRepository;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class RenameFolderUseCase {

    private final FolderRepository folderRepository;

    public RenameFolderUseCase(FolderRepository folderRepository) {
        this.folderRepository = folderRepository;
    }

    public FolderDto execute(String folderId, RenameFolderRequest request, UUID userId) {
        UUID id = UUID.fromString(folderId);

        // Find folder
        Folder folder = folderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Carpeta no encontrada"));

        // Verify ownership
        if (!folder.getCreatedBy().equals(userId)) {
            throw new IllegalArgumentException("No tienes permisos sobre esta carpeta");
        }

        // Validate name
        String name = request.name();
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre no puede estar vacío");
        }
        if (name.length() > 255) {
            throw new IllegalArgumentException("El nombre no puede exceder 255 caracteres");
        }

        // Check for duplicate name (exclude current folder)
        String trimmedName = name.trim();
        boolean exists = folderRepository.findAllByCreatedBy(userId).stream()
                .anyMatch(f -> f.getName().equalsIgnoreCase(trimmedName) && !f.getId().equals(id));
        if (exists) {
            throw new IllegalArgumentException("Ya existe una carpeta con este nombre");
        }

        // Rename
        folder.setName(trimmedName);
        Folder saved = folderRepository.save(folder);

        return new FolderDto(
                saved.getId().toString(),
                saved.getName(),
                saved.getCreatedAt().toString()
        );
    }

    public record FolderDto(String id, String name, String createdAt) {}
}