package com.enri.zap.application.file;

import com.enri.zap.application.file.dto.CreateFolderRequest;
import com.enri.zap.domain.file.entity.Folder;
import com.enri.zap.domain.file.repository.FolderRepository;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class CreateFolderUseCase {

    private final FolderRepository folderRepository;

    public CreateFolderUseCase(FolderRepository folderRepository) {
        this.folderRepository = folderRepository;
    }

    public FolderDto execute(CreateFolderRequest request, UUID userId) {
        // Validate name
        String name = request.name();
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre no puede estar vacío");
        }
        if (name.length() > 255) {
            throw new IllegalArgumentException("El nombre no puede exceder 255 caracteres");
        }
        // Check for duplicate name
        if (folderRepository.existsByNameAndCreatedBy(name.trim(), userId)) {
            throw new IllegalArgumentException("Ya existe una carpeta con este nombre");
        }

        // Create folder
        Folder folder = new Folder(UUID.randomUUID(), name.trim(), userId);
        Folder saved = folderRepository.save(folder);

        return new FolderDto(
                saved.getId().toString(),
                saved.getName(),
                saved.getCreatedAt().toString()
        );
    }

    public record FolderDto(String id, String name, String createdAt) {}
}