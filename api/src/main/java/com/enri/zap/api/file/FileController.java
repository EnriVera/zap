package com.enri.zap.api.file;

import com.enri.zap.application.file.*;
import com.enri.zap.application.file.dto.ConfirmUploadRequest;
import com.enri.zap.application.file.dto.CreateFolderRequest;
import com.enri.zap.application.file.dto.RenameFolderRequest;
import com.enri.zap.application.file.dto.UploadRequest;
import com.enri.zap.api.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@Tag(name = "Files", description = "File upload, share, folder and download operations")
public class FileController {

    private final UploadFileUseCase uploadFileUseCase;
    private final ConfirmFileUseCase confirmFileUseCase;
    private final ShareFileUseCase shareFileUseCase;
    private final DownloadUseCase downloadUseCase;
    private final GetFilesUseCase getFilesUseCase;
    private final CreateFolderUseCase createFolderUseCase;
    private final RenameFolderUseCase renameFolderUseCase;
    private final DeleteFolderUseCase deleteFolderUseCase;

    public FileController(
            UploadFileUseCase uploadFileUseCase,
            ConfirmFileUseCase confirmFileUseCase,
            ShareFileUseCase shareFileUseCase,
            DownloadUseCase downloadUseCase,
            GetFilesUseCase getFilesUseCase,
            CreateFolderUseCase createFolderUseCase,
            RenameFolderUseCase renameFolderUseCase,
            DeleteFolderUseCase deleteFolderUseCase) {
        this.uploadFileUseCase = uploadFileUseCase;
        this.confirmFileUseCase = confirmFileUseCase;
        this.shareFileUseCase = shareFileUseCase;
        this.downloadUseCase = downloadUseCase;
        this.getFilesUseCase = getFilesUseCase;
        this.createFolderUseCase = createFolderUseCase;
        this.renameFolderUseCase = renameFolderUseCase;
        this.deleteFolderUseCase = deleteFolderUseCase;
    }

    // ============ Folder Endpoints ============

    @PostMapping("/folders")
    @Operation(summary = "Create folder", description = "Create a new folder")
    public ResponseEntity<?> createFolder(
            @RequestBody CreateFolderRequest request,
            @CurrentUser UUID userId) {
        try {
            return ResponseEntity.ok(createFolderUseCase.execute(request, userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @PatchMapping("/folders/{folderId}")
    @Operation(summary = "Rename folder", description = "Rename an existing folder")
    public ResponseEntity<?> renameFolder(
            @PathVariable String folderId,
            @RequestBody RenameFolderRequest request,
            @CurrentUser UUID userId) {
        try {
            return ResponseEntity.ok(renameFolderUseCase.execute(folderId, request, userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/folders/{folderId}")
    @Operation(summary = "Delete folder", description = "Delete a folder and all its files")
    public ResponseEntity<?> deleteFolder(
            @PathVariable String folderId,
            @CurrentUser UUID userId) {
        try {
            deleteFolderUseCase.execute(folderId, userId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    // ============ File Endpoints ============

    @PostMapping("/files/upload")
    @Operation(summary = "Request upload URL", description = "Request a pre-signed URL for uploading a file to S3")
    public ResponseEntity<?> requestUpload(
            @RequestBody UploadRequest request,
            @CurrentUser UUID userId) {
        try {
            return ResponseEntity.ok(uploadFileUseCase.execute(request, userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @PostMapping("/files/confirm")
    public ResponseEntity<?> confirmUpload(
            @RequestBody ConfirmUploadRequest request,
            @CurrentUser UUID userId) {
        try {
            return ResponseEntity.ok(confirmFileUseCase.execute(request.fileId(), request.uploadId(), userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * Get files and folders for current user.
     * Optional folderId query param to filter by folder (null for root).
     */
    @GetMapping("/files")
    public ResponseEntity<?> getFiles(
            @RequestParam(required = false) String folderId,
            @CurrentUser UUID userId) {
        try {
            UUID folderUUID = folderId != null ? UUID.fromString(folderId) : null;
            var items = getFilesUseCase.execute(userId, folderUUID);
            return ResponseEntity.ok(new FileListResponse(items));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * Comparte un archivo confirmado.
     * POST /api/files/share/{fileId}?expiresIn=7
     */
    @PostMapping("/files/share/{fileId}")
    public ResponseEntity<?> shareFile(
            @PathVariable String fileId,
            @RequestParam(defaultValue = "7") int expiresIn,
            @CurrentUser UUID userId) {
        try {
            return ResponseEntity.ok(shareFileUseCase.execute(fileId, expiresIn, userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * Descarga un archivo via token de compartición.
     * GET /api/files/download/{token}
     * Retorna redirect a URL de S3.
     */
    @GetMapping("/files/download/{token}")
    public ResponseEntity<?> downloadFile(@PathVariable String token) {
        try {
            var response = downloadUseCase.execute(token);
            return ResponseEntity.ok(new DownloadUrlResponse(response.downloadUrl()));
        } catch (IllegalArgumentException e) {
            String message = e.getMessage();
            if (message != null && message.toLowerCase().contains("expired")) {
                return ResponseEntity.status(HttpStatus.GONE).build();
            }
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    public record ErrorResponse(String error) {}
    public record DownloadUrlResponse(String url) {}
    public record FileListResponse(List<GetFilesUseCase.ItemDto> items) {}
}