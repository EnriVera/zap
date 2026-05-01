package com.enri.zap.domain.file.valueobject;

import java.util.Set;
import java.util.regex.Pattern;

public record ContentType(String value) {

    private static final Set<String> BLOCKED_TYPES = Set.of(
        "application/x-msdownload",
        "application/x-executable",
        "application/x-dosexec",
        "application/x-msdos-program",
        "application/x-sh",
        "application/x-bat",
        "application/x-msi",
        "application/vnd.microsoft.portable-executable"
    );

    private static final Pattern BLOCKED_PATTERNS = Pattern.compile(
        ".*(x-executable|x-sharedlib|x-object|x-coredump).*"
    );

    public ContentType {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Content type cannot be empty");
        }
    }

    public void validate() {
        String lower = value.toLowerCase();
        if (BLOCKED_TYPES.contains(lower) || BLOCKED_PATTERNS.matcher(lower).matches()) {
            throw new IllegalArgumentException("Content type not allowed: " + value);
        }
    }

    public String value() { return value; }
}