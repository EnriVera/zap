package com.enri.zap.domain.file.repository;

import com.enri.zap.domain.file.entity.ShareToken;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShareTokenRepository {
    Optional<ShareToken> findByToken(String token);
    Optional<ShareToken> findByFileId(UUID fileId);
    ShareToken save(ShareToken shareToken);
    void delete(ShareToken shareToken);
    List<ShareToken> findAllExpired(Instant before);
}