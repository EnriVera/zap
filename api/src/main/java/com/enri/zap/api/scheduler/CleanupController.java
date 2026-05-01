package com.enri.zap.api.scheduler;

import com.enri.zap.application.scheduler.FileCleanupScheduler;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Endpoint manual para ejecutar el cleanup de archivos expirados.
 * Útil para testing o ejecución bajo demanda.
 */
@RestController
@RequestMapping("/api/admin")
public class CleanupController {

    private final FileCleanupScheduler cleanupScheduler;

    public CleanupController(FileCleanupScheduler cleanupScheduler) {
        this.cleanupScheduler = cleanupScheduler;
    }

    @PostMapping("/cleanup")
    public ResponseEntity<Map<String, Object>> triggerCleanup() {
        LocalDateTime startTime = LocalDateTime.now();

        // Execute cleanup
        cleanupScheduler.cleanupExpiredFiles();

        LocalDateTime endTime = LocalDateTime.now();

        return ResponseEntity.ok(Map.of(
            "status", "completed",
            "triggeredAt", startTime.toString(),
            "completedAt", endTime.toString(),
            "message", "Cleanup executed successfully. Check logs for details."
        ));
    }
}