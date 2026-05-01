import { useState, useEffect, useCallback } from "react";
import { Header } from "../../organisms/Header/Header";
import { Vista } from "../../organisms/Vista/Vista";
import { PlanInfoBox } from "../../organisms/PlanInfoBox/PlanInfoBox";
import { LangToggle } from "../../molecules/LangToggle/LangToggle";
import { Button } from "../../atoms/Button/Button";
import { Modal } from "../../organisms/Modal/Modal";
import { getFiles, shareFile, requestUpload, uploadMultipart, confirmUpload, type StoredFile } from "../../../lib/api";
import type { Translations, Lang } from "../../i18n/translations";
import type { DashboardItem } from "../../../types/file";

// Extension patterns for executable files (same as HomeTemplate)
const EXECUTABLE_EXTENSIONS = [
  ".exe", ".bin", ".sh", ".bat", ".cmd", ".msi", ".app", ".dmg",
  ".deb", ".rpm", ".jar", ".class", ".py", ".rb", ".pl", ".php",
  ".js", ".ts", ".node", ".dll", ".so", ".dylib", ".scr",
  ".com", ".pif", ".application", ".gadget", ".wsf",
  ".mst", ".ps1", ".psm1", ".vbs", ".vba", ".ocx", ".reg",
];

function isExecutableOrFolder(file: File): boolean {
  const lowerName = file.name.toLowerCase();

  if (EXECUTABLE_EXTENSIONS.some(ext => lowerName.endsWith(ext))) {
    return true;
  }

  if (file.name.endsWith("/") || file.name.includes("\\")) {
    return true;
  }

  if (file.size === 0 && file.type === "") {
    const webkitPath = (file as unknown as { webkitRelativePath?: string }).webkitRelativePath;
    if (webkitPath && (webkitPath.includes("/") || webkitPath.includes("\\"))) {
      return true;
    }
    if (!lowerName.includes(".") && !lowerName.includes("/")) {
      return true;
    }
  }

  if (file.type === "folder" || file.type === "inode/directory" || file.type === "application/x-empty") {
    return true;
  }

  const hasExtension = /\.[a-zA-Z0-9]+$/.test(file.name);
  if (file.size === 0 && !hasExtension && file.name.length > 0) {
    return true;
  }

  return false;
}

function filterValidFiles(files: File[]): { valid: File[]; invalid: File[] } {
  const valid: File[] = [];
  const invalid: File[] = [];

  for (const file of files) {
    if (isExecutableOrFolder(file)) {
      invalid.push(file);
    } else {
      valid.push(file);
    }
  }

  return { valid, invalid };
}

interface DashboardTemplateProps {
  t: Translations;
  lang: Lang;
  toggle: () => void;
  email: string;
  token: string | null;
  onLogout: () => void;
  onUpload: () => void;
}

export function DashboardTemplate({
  t,
  lang,
  toggle,
  email,
  token,
  onLogout,
  onUpload,
}: DashboardTemplateProps) {
  const [items, setItems] = useState<DashboardItem[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [blockedError, setBlockedError] = useState<string | null>(null);

  // Load files
  const loadItems = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const { items: apiItems } = await getFiles({ token });

      // Transform API items to DashboardItem
      const transformed = apiItems
        .filter((item): item is { file: StoredFile } => 'file' in item)
        .map(({ file: f }) => ({
          id: f.id,
          name: f.name,
          size: f.size,
          downloads: f.downloads,
          date: new Date(f.date),
          expiresAt: f.expiresAt ? new Date(f.expiresAt).getTime() : 0,
          url: f.url,
        } as StoredFile));

      setItems(transformed);
    } catch (e) {
      console.error("Failed to load items:", e);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    loadItems();
  }, [token, loadItems]);

  const shareFileAction = async (fileId: string): Promise<string> => {
    if (!token) throw new Error("Not authenticated");
    const { token: shareToken } = await shareFile({ fileId, token });
    return shareToken;
  };

  // Handle adding files - auto upload
  const handleAddFiles = async (rawFiles: File[]) => {
    const { valid, invalid } = filterValidFiles(rawFiles);
    if (invalid.length > 0) {
      setBlockedError(t.blockedList);
    }
    if (valid.length === 0 || !token) return;

    setUploading(true);

    try {
      for (const file of valid) {
        const { fileId, uploadId, partUrls } = await requestUpload({
          fileName: file.name,
          fileSize: file.size,
          contentType: file.type || "application/octet-stream",
          token,
        });

        await uploadMultipart({
          file,
          fileId,
          uploadId,
          partUrls,
          onProgress: () => {},
        });

        await confirmUpload({ fileId, uploadId, token });
      }

      await loadItems();
    } catch (e) {
      console.error("Upload failed:", e);
      setBlockedError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const copyUrl = async (id: string, url: string) => {
    try {
      let shareToken: string;
      if (url) {
        shareToken = url.split("/").pop()!;
      } else {
        shareToken = await shareFileAction(id);
      }
      const finalUrl = `${window.location.origin}/download?token=${shareToken}`;
      await navigator.clipboard.writeText(finalUrl);
      setCopied(id);
      setTimeout(() => setCopied(null), 20_000);
    } catch (e) {
      console.error("Failed to copy:", e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        logoSize={26}
        right={
          <>
            <span className="hidden sm:block text-sm text-ink-soft">{email}</span>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                const input = document.createElement("input");
                input.type = "file";
                input.multiple = true;
                input.onchange = (e) => {
                  const files = Array.from((e.target as HTMLInputElement).files ?? []);
                  handleAddFiles(files);
                };
                input.click();
              }}
              disabled={uploading}
            >
              {uploading ? t.processing : t.upload}
            </Button>
            <button
              onClick={onLogout}
              className="bg-transparent border-none text-sm text-ink-soft hover:text-ink-muted transition-colors duration-150 font-body cursor-pointer"
            >
              {t.logout}
            </button>
            <LangToggle lang={lang} toggle={toggle} label={t.langToggle} />
          </>
        }
      />

      <div className="border-b border-line" />

      <main className="flex-1 px-4 sm:px-10 py-8 sm:py-12 max-w-[960px] mx-auto w-full animate-fade-in">
        <h1 className="font-display font-bold text-[28px] mb-8 text-ink">
          {t.dashTitle}
        </h1>

        <Vista
          items={items}
          loading={loading}
          copied={copied}
          onCopy={copyUrl}
          t={t}
        />

        {/* Drop zone for additional files */}
        <div
          onDrop={(e) => {
            e.preventDefault();
            const files = Array.from(e.dataTransfer.files);
            if (files.length) handleAddFiles(files);
          }}
          onDragOver={(e) => {
            e.preventDefault();
          }}
          onClick={() => {
            if (uploading) return;
            const input = document.createElement("input");
            input.type = "file";
            input.multiple = true;
            input.onchange = (e) => {
              const files = Array.from((e.target as HTMLInputElement).files ?? []);
              handleAddFiles(files);
            };
            input.click();
          }}
          className={`mt-6 rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-200 ${
            uploading
              ? "border-accent bg-accent-bg"
              : "border-line-stronger hover:border-ink-faint"
          }`}
        >
          {uploading ? (
            <div>
              <p className="text-ink font-semibold">{t.processing}</p>
            </div>
          ) : (
            <div>
              <div className="w-10 h-10 rounded-xl bg-fill-soft flex items-center justify-center mx-auto mb-3 text-ink-muted">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-ink-soft text-sm">{t.dropZoneInline}</p>
            </div>
          )}
        </div>

        <PlanInfoBox t={t} />
      </main>

      {/* Error modal */}
      {blockedError && (
        <Modal onClose={() => setBlockedError(null)}>
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-danger-bg flex items-center justify-center mx-auto mb-5">
              <svg className="w-7 h-7 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="font-display font-bold text-lg text-ink mb-3">
              {t.blockedTitle}
            </h2>
            <p className="text-ink-soft text-sm mb-8 leading-relaxed">
              {blockedError}
            </p>
            <Button variant="primary" onClick={() => setBlockedError(null)}>
              {t.cancel}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}