package com.enri.zap.application.scheduler;

import com.enri.zap.domain.file.entity.FileMetadata;
import com.enri.zap.domain.file.entity.ShareToken;
import com.enri.zap.domain.file.repository.FileMetadataRepository;
import com.enri.zap.domain.file.repository.ShareTokenRepository;
import com.enri.zap.infrastructure.s3.S3Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Scheduler que limpia archivos expirados.
 * Ejecuta diariamente a medianoche.
 * Elimina tokens expirados y archivos huérfanos (sin tokens activos).
 */
@Component
public class FileCleanupScheduler {

    private static final Logger log = LoggerFactory.getLogger(FileCleanupScheduler.class);

    private final ShareTokenRepository shareTokenRepository;
    private final FileMetadataRepository fileMetadataRepository;
    private final S3Service s3Service;

    public FileCleanupScheduler(
            ShareTokenRepository shareTokenRepository,
            FileMetadataRepository fileMetadataRepository,
            S3Service s3Service) {
        this.shareTokenRepository = shareTokenRepository;
        this.fileMetadataRepository = fileMetadataRepository;
        this.s3Service = s3Service;
    }

    @Scheduled(cron = "0 0 0 * * *") // Daily at midnight
    @Transactional
    public void cleanupExpiredFiles() {
        log.info("========================================");
        log.info("STARTING FILE CLEANUP SCHEDULER");
        log.info("Execution time: {}", LocalDateTime.now());
        log.info("========================================");

        Instant now = Instant.now();
        log.debug("Current time (UTC): {}", now);

        // 1. Get all expired tokens
        log.info("STEP 1: Querying expired share tokens...");
        List<ShareToken> expiredTokens = shareTokenRepository.findAllExpired(now);
        log.info("Found {} expired token(s) to process", expiredTokens.size());

        if (expiredTokens.isEmpty()) {
            log.info("No expired tokens found. Exiting cleanup.");
            log.info("========================================");
            log.info("CLEANUP COMPLETED - No action needed");
            log.info("========================================");
            return;
        }

        // Log details of expired tokens
        int fileTokensCount = 0;
        int folderTokensCount = 0;
        for (ShareToken token : expiredTokens) {
            if (token.getFileId() != null) {
                fileTokensCount++;
                log.debug("  - File token: id={}, fileId={}, expiredAt={}",
                    token.getId(), token.getFileId(), token.getExpiresAt());
            } else {
                folderTokensCount++;
                log.debug("  - Folder token: id={}, folderId={}, expiredAt={}",
                    token.getId(), token.getFolderId(), token.getExpiresAt());
            }
        }
        log.info("Breakdown: {} file tokens, {} folder tokens", fileTokensCount, folderTokensCount);

        // 2. Collect file IDs from expired tokens (for files, not folders)
        log.info("STEP 2: Collecting file IDs from expired tokens...");
        Set<UUID> expiredFileIds = expiredTokens.stream()
                .filter(t -> t.getFileId() != null)
                .map(ShareToken::getFileId)
                .collect(Collectors.toSet());
        log.info("Collected {} unique file ID(s) from expired tokens", expiredFileIds.size());

        // 3. Delete expired tokens from DB
        log.info("STEP 3: Deleting expired tokens from database...");
        int deletedTokens = 0;
        int failedTokens = 0;
        for (ShareToken token : expiredTokens) {
            try {
                shareTokenRepository.delete(token);
                deletedTokens++;
                log.debug("  Deleted token: {}", token.getId());
            } catch (Exception e) {
                failedTokens++;
                log.error("  FAILED to delete token {}: {}", token.getId(), e.getMessage());
            }
        }
        log.info("Token deletion results: {} deleted, {} failed", deletedTokens, failedTokens);

        // 4. Process orphaned files (files with no active tokens)
        log.info("STEP 4: Checking for orphaned files...");
        int s3Deleted = 0;
        int dbDeleted = 0;
        int skippedFiles = 0;

        if (!expiredFileIds.isEmpty()) {
            List<UUID> allFileIds = expiredFileIds.stream().toList();
            List<FileMetadata> filesToCheck = fileMetadataRepository.findAllById(allFileIds);
            log.info("Found {} file(s) metadata to evaluate", filesToCheck.size());

            for (FileMetadata file : filesToCheck) {
                log.debug("  Checking file: id={}, name={}, s3Key={}", file.getId(), file.getFileName(), file.getS3Key());

                // Try to find any active token for this file
                var activeToken = shareTokenRepository.findByFileId(file.getId());

                if (activeToken.isEmpty()) {
                    // No active token - file is orphaned
                    log.info("  File {} is ORPHANED (no active tokens) - scheduling deletion", file.getFileName());

                    // Delete from S3
                    try {
                        s3Service.deleteFile(file.getS3Key());
                        s3Deleted++;
                        log.info("    ✓ Deleted S3 object: s3Key={}", file.getS3Key());
                    } catch (Exception e) {
                        log.error("    ✗ FAILED to delete S3 object {}: {}", file.getS3Key(), e.getMessage());
                    }

                    // Delete from DB
                    try {
                        fileMetadataRepository.delete(file.getId());
                        dbDeleted++;
                        log.info("    ✓ Deleted file metadata: id={}", file.getId());
                    } catch (Exception e) {
                        log.error("    ✗ FAILED to delete file metadata {}: {}", file.getId(), e.getMessage());
                    }
                } else {
                    // Still has active token
                    skippedFiles++;
                    log.debug("    Skipped - still has active token");
                }
            }
        } else {
            log.info("No files to check (expired tokens were folder tokens only)");
        }

        log.info("Orphan cleanup results: S3 deleted={}, DB deleted={}, Skipped={}", s3Deleted, dbDeleted, skippedFiles);

        // Summary
        log.info("========================================");
        log.info("CLEANUP SUMMARY");
        log.info("========================================");
        log.info("Expired tokens processed: {}", expiredTokens.size());
        log.info("Tokens deleted from DB:   {}", deletedTokens);
        log.info("Tokens failed to delete:  {}", failedTokens);
        log.info("S3 files deleted:        {}", s3Deleted);
        log.info("DB records deleted:      {}", dbDeleted);
        log.info("Files skipped (active):   {}", skippedFiles);
        log.info("Execution completed at:   {}", LocalDateTime.now());
        log.info("========================================");
    }
}