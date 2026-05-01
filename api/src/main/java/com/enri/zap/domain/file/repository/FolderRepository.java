package com.enri.zap.domain.file.repository;

import com.enri.zap.domain.file.entity.Folder;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FolderRepository {

    Optional<Folder> findById(UUID id);

    List<Folder> findAllByCreatedBy(UUID userId);

    boolean existsByNameAndCreatedBy(String name, UUID userId);

    Folder save(Folder folder);

    void delete(UUID id);
}