import { useState, useEffect, useRef } from "react";
import { ZapLogo } from "../../atoms/ZapLogo/ZapLogo";
import type { StagedFile } from "../../../types/file";
import { requestUpload, uploadMultipart, confirmUpload } from "../../../lib/api";

interface UploadProgressOverlayProps {
  files: StagedFile[];
  token: string;
  onDone: (uploadedFileIds: string[]) => void;
  onError?: (error: Error) => void;
}

interface FileProgress {
  name: string;
  status: "pending" | "uploading" | "confirming" | "done" | "error";
  progress: number;
  error?: string;
  fileId?: string;
}

export function UploadProgressOverlay({
  files,
  token,
  onDone,
  onError,
}: UploadProgressOverlayProps) {
  const [fileProgress, setFileProgress] = useState<FileProgress[]>(
    files.map((f) => ({ name: f.name, status: "pending", progress: 0 }))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const abortRef = useRef(false);
  const uploadedIdsRef = useRef<string[]>([]);

  useEffect(() => {
    processNextFile(0);
    return () => {
      abortRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setFilePct = (index: number, pct: number) => {
    setFileProgress((prev) =>
      prev.map((f, i) => (i === index ? { ...f, progress: pct } : f))
    );
    setOverallProgress(Math.round((index * 100 + pct) / files.length));
  };

  const processNextFile = async (index: number) => {
    if (abortRef.current || index >= files.length) {
      setTimeout(() => onDone(uploadedIdsRef.current), 400);
      return;
    }

    setCurrentIndex(index);
    const file = files[index];

    setFileProgress((prev) =>
      prev.map((f, i) =>
        i === index ? { ...f, status: "uploading", progress: 0 } : f
      )
    );

    try {
      const contentType = file.raw.type || "application/octet-stream";

      const { fileId, uploadId, partUrls } = await requestUpload({
        fileName: file.name,
        fileSize: file.size,
        contentType,
        token,
      });

      await uploadMultipart({
        file: file.raw,
        fileId,
        uploadId,
        partUrls,
        onProgress: (pct) => setFilePct(index, pct),
      });

      setFileProgress((prev) =>
        prev.map((f, i) =>
          i === index ? { ...f, status: "confirming", progress: 100 } : f
        )
      );

      const { fileId: confirmedId } = await confirmUpload({ fileId, uploadId, token });

      uploadedIdsRef.current.push(confirmedId);

      setFileProgress((prev) =>
        prev.map((f, i) =>
          i === index
            ? { ...f, status: "done", progress: 100, fileId: confirmedId }
            : f
        )
      );
    } catch (err) {
      const error = err as Error;
      setFileProgress((prev) =>
        prev.map((f, i) =>
          i === index ? { ...f, status: "error", error: error.message } : f
        )
      );
      onError?.(error);
    }

    // Always continue to next file, even on error
    processNextFile(index + 1);
  };

  const pct = Math.min(Math.round(overallProgress), 100);
  const currentFile = fileProgress[currentIndex];

  return (
    <div className="fixed inset-0 bg-bg/92 backdrop-blur-xl flex items-center justify-center z-[200] animate-fade-in">
      <div className="text-center animate-scale-in">
        <div className="w-18 h-18 rounded-2xl bg-surface shadow-[0_8px_32px_rgba(28,25,23,0.1)] flex items-center justify-center mx-auto mb-6">
          <ZapLogo size={28} />
        </div>
        <div className="w-60 h-1 bg-line-strong rounded-full overflow-hidden mx-auto mb-3">
          <div
            className="h-full bg-accent rounded-full transition-[width] duration-100 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-sm text-ink-soft">{pct}%</p>
        <p className="text-sm text-ink-muted mt-1.5">
          {currentFile?.status === "uploading" && currentFile?.name}
          {currentFile?.status === "confirming" && "Confirming..."}
          {currentFile?.status === "done" && "Done!"}
          {currentFile?.status === "error" && (currentFile?.error ?? "Error")}
        </p>
        {files.length > 1 && (
          <p className="text-xs text-ink-faint mt-1">
            File {currentIndex + 1} of {files.length}
          </p>
        )}
      </div>
    </div>
  );
}
