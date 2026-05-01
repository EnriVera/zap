import { useState } from "react";
import { Header } from "../../organisms/Header/Header";
import { DropZone } from "../../organisms/DropZone/DropZone";
import { AuthEmailModal } from "../../organisms/AuthEmailModal/AuthEmailModal";
import { AuthOTPModal } from "../../organisms/AuthOTPModal/AuthOTPModal";
import { UploadProgressOverlay } from "../../organisms/UploadProgressOverlay/UploadProgressOverlay";
import { LangToggle } from "../../molecules/LangToggle/LangToggle";
import { Modal } from "../../organisms/Modal/Modal";
import { Button } from "../../atoms/Button/Button";
import type { StagedFile } from "../../../types/file";
import type { Translations, Lang } from "../../../i18n/translations";

// Extension patterns for executable files
const EXECUTABLE_EXTENSIONS = [
  ".exe", ".bin", ".sh", ".bat", ".cmd", ".msi", ".app", ".dmg",
  ".deb", ".rpm", ".jar", ".class", ".py", ".rb", ".pl", ".php",
  ".js", ".ts", ".node", ".dll", ".so", ".dylib", ".scr",
  ".com", ".pif", ".application", ".gadget", ".msi", ".wsf",
  ".mst", ".ps1", ".psm1", ".vbs", ".vba", ".ocx", ".reg",
];

function isExecutableOrFolder(file: File): boolean {
  const lowerName = file.name.toLowerCase();

  // Check executable extensions first
  if (EXECUTABLE_EXTENSIONS.some(ext => lowerName.endsWith(ext))) {
    return true;
  }

  // Check for folder/directory - multiple detection methods
  // Method 1: Check for directory indicator in name (trailing slash or backslash)
  if (file.name.endsWith("/") || file.name.includes("\\")) {
    return true;
  }

  // Method 2: Zero size + empty type + has webkitRelativePath (indicates folder contents)
  if (file.size === 0 && file.type === "") {
    const webkitPath = (file as unknown as { webkitRelativePath?: string }).webkitRelativePath;
    // If it has a path with folder structure, it's likely from a folder drag
    if (webkitPath && (webkitPath.includes("/") || webkitPath.includes("\\"))) {
      return true;
    }
    // If it's zero bytes with no extension and just a name, likely empty folder
    if (!lowerName.includes(".") && !lowerName.includes("/")) {
      return true;
    }
  }

  // Method 3: Check MIME type for directories (some browsers)
  if (file.type === "folder" || file.type === "inode/directory" || file.type === "application/x-empty") {
    return true;
  }

  // Method 4: File with no extension and zero size (suspicious - possibly empty folder)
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

type AuthStep = null | "email" | "otp";

interface HomeTemplateProps {
  t: Translations;
  lang: Lang;
  toggle: () => void;
  user: string | null;
  token: string | null;
  onVerified: (email: string, token: string) => void;
  onUploadDone: () => void;
  onGoToDashboard: () => void;
}

export function HomeTemplate({
  t,
  lang,
  toggle,
  user,
  token,
  onVerified,
  onUploadDone,
  onGoToDashboard,
}: HomeTemplateProps) {
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);
  const [authStep, setAuthStep] = useState<AuthStep>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [processing, setProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [blockedError, setBlockedError] = useState<string | null>(null);

  

  const handleZapIt = () => {
    if (!user || !token) {
      setAuthStep("email");
    } else {
      setProcessing(true);
    }
  };

  const handleEmailSent = (email: string) => {
    setAuthEmail(email);
    setAuthStep("otp");
  };

  const handleVerified = (email: string, newToken: string) => {
    // Save to sessionStorage
    sessionStorage.setItem("zap_token", newToken);
    sessionStorage.setItem("zap_email", email);
    onVerified(email, newToken);
    setAuthStep(null);
    setProcessing(true);
  };

  const handleUploadDone = (uploadedFileIds: string[]) => {
    setProcessing(false);
    setStagedFiles([]);
    setUploadError(null);
    onUploadDone();
  };

  const handleUploadError = (error: Error) => {
    setUploadError(error.message);
    setProcessing(false);
  };

  const toStaged = (raw: File[]): StagedFile[] =>
    raw.map((f) => ({ name: f.name, size: f.size, raw: f }));

  const hasFiles = stagedFiles.length > 0;

  return (
    <div className="h-screen flex flex-col">
      <Header
        right={
          <>
            {user && (
              <button
                onClick={onGoToDashboard}
                className="bg-transparent border-none text-sm text-ink-soft hover:text-ink-muted transition-colors duration-150 font-body cursor-pointer"
              >
                {t.dashTitle} →
              </button>
            )}
            <LangToggle lang={lang} toggle={toggle} label={t.langToggle} />
          </>
        }
      />

      <div className="px-10 pb-3 shrink-0">
        <p className="font-display font-bold text-sm text-ink-soft tracking-tight">
          {t.tagline}
        </p>
      </div>

      <div className="flex-1 px-10 min-h-0 flex flex-col">
        <DropZone
          files={stagedFiles}
          onFiles={(raw) => {
            const { valid, invalid } = filterValidFiles(raw);
            if (invalid.length > 0) {
              setBlockedError(t.blockedList);
            }
            if (valid.length > 0) {
              setStagedFiles((prev) => [...prev, ...toStaged(valid)]);
            }
          }}
          onRemove={(i) => setStagedFiles((prev) => prev.filter((_, idx) => idx !== i))}
          t={t}
        />
      </div>

      <footer className="px-10 py-5 flex items-center justify-between shrink-0">
        <span className="text-sm text-ink-faint">
          {hasFiles ? t.fileCount(stagedFiles.length) : ""}
        </span>
        <button
          onClick={handleZapIt}
          disabled={!hasFiles}
          className={`px-8 py-3.5 rounded-2xl text-sm font-display font-bold tracking-tight transition-all duration-200 ease-out border-none ${
            hasFiles
              ? "bg-accent text-ink cursor-pointer shadow-[0_4px_20px_rgba(200,150,50,0.25)] hover:scale-[1.03]"
              : "bg-line-strong text-ink-soft cursor-default scale-[0.98]"
          }`}
        >
          {t.zapIt} ⚡
        </button>
      </footer>

      {authStep === "email" && (
        <AuthEmailModal
          t={t}
          onSend={handleEmailSent}
          onClose={() => setAuthStep(null)}
        />
      )}
      {authStep === "otp" && (
        <AuthOTPModal
          t={t}
          email={authEmail}
          onVerify={handleVerified}
          onBack={() => setAuthStep("email")}
        />
      )}

      {processing && token && (
        <UploadProgressOverlay
          files={stagedFiles}
          token={token}
          onDone={handleUploadDone}
          onError={handleUploadError}
        />
      )}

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
