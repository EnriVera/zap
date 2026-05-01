package com.enri.zap.application.file;

import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.entity.Folder;
import com.enri.zap.domain.file.entity.ShareToken;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import com.enri.zap.domain.file.repository.FolderRepository;
import com.enri.zap.domain.file.repository.ShareTokenRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class GetFilesUseCase {

    private final FileMetadataRepository fileMetadataRepository;
    private final FolderRepository folderRepository;
    private final ShareTokenRepository shareTokenRepository;

    public GetFilesUseCase(
            FileMetadataRepository fileMetadataRepository,
            FolderRepository folderRepository,
            ShareTokenRepository shareTokenRepository) {
        this.fileMetadataRepository = fileMetadataRepository;
        this.folderRepository = folderRepository;
        this.shareTokenRepository = shareTokenRepository;
    }

    /**
     * Get files and folders for a user, optionally filtered by folderId.
     * @param userId The user ID
     * @param folderId Optional folder ID to filter by (null for root)
     * @return Combined list of folders and files
     */
    public List<ItemDto> execute(UUID userId, UUID folderId) {
        // Get folders (always at root level, folderId = null)
        List<FolderDto> folders = folderRepository.findAllByCreatedBy(userId).stream()
                .map(this::folderToDto)
                .toList();

        // Get files in the specified folder (or root if folderId is null)
        List<FileDto> files = fileMetadataRepository.findAllByUploadedBy(userId).stream()
                .filter(f -> f.getStatus() == FileMetadata.UploadStatus.CONFIRMED)
                .filter(f -> {
                    if (folderId == null) {
                        return f.getFolderId() == null; // root level
                    } else {
                        return folderId.equals(f.getFolderId()); // inside folder
                    }
                })
                .map(this::fileToDto)
                .toList();

        // Combine: folders first (sorted), then files (sorted)
        return Stream.concat(
                folders.stream().map(f -> new ItemDto.FolderItem(f)),
                files.stream().map(f -> new ItemDto.FileItem(f))
        ).collect(Collectors.toList());
    }

    /**
     * Get all folders for a user (used by UI for folder picker)
     */
    public List<FolderDto> getFolders(UUID userId) {
        return folderRepository.findAllByCreatedBy(userId).stream()
                .map(this::folderToDto)
                .toList();
    }

    private FolderDto folderToDto(Folder f) {
        return new FolderDto(
                f.getId().toString(),
                f.getName(),
                f.getCreatedAt().toString()
        );
    }

    private FileDto fileToDto(FileMetadata f) {
        var shareToken = shareTokenRepository.findByFileId(f.getId());
        int downloads = shareToken.map(ShareToken::getDownloadsCount).orElse(0);
        String expiresAt = shareToken.map(s -> s.getExpiresAt().toString()).orElse("");
        String url = shareToken.map(s -> "/api/files/download/" + s.getToken()).orElse("");

        return new FileDto(
                f.getId().toString(),
                f.getFileName(),
                f.getFileSize(),
                downloads,
                f.getCreatedAt().toString(),
                expiresAt,
                url,
                f.getFolderId() != null ? f.getFolderId().toString() : null
        );
    }

    public record FolderDto(String id, String name, String createdAt) {}

    public record FileDto(
            String id,
            String name,
            Long size,
            int downloads,
            String date,
            String expiresAt,
            String url,
            String folderId
    ) {}

    public sealed interface ItemDto permits ItemDto.FileItem, ItemDto.FolderItem {
        record FileItem(FileDto file) implements ItemDto {}
        record FolderItem(FolderDto folder) implements ItemDto {}
    }
}