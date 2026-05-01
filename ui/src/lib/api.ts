const API_BASE = "/api";
const PART_SIZE = 10 * 1024 * 1024; // 10MB

export interface MultipartState {
  fileId: string;
  uploadId: string;
  partUrls: string[];
  completedParts: Set<number>;
}

// ============ Folder API ============

export interface FolderItem {
  id: string;
  name: string;
  createdAt: string;
}

export async function createFolder(args: {
  name: string;
  token: string;
}): Promise<FolderItem> {
  const res = await fetch(`${API_BASE}/folders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${args.token}`,
    },
    body: JSON.stringify({ name: args.name }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}

export async function renameFolder(args: {
  folderId: string;
  name: string;
  token: string;
}): Promise<FolderItem> {
  const res = await fetch(`${API_BASE}/folders/${args.folderId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${args.token}`,
    },
    body: JSON.stringify({ name: args.name }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}

export async function deleteFolder(args: {
  folderId: string;
  token: string;
}): Promise<void> {
  const res = await fetch(`${API_BASE}/folders/${args.folderId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${args.token}` },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }
}

// ============ File API ============

export async function requestUpload(args: {
  fileName: string;
  fileSize: number;
  contentType: string;
  token: string;
  folderId?: string;
}): Promise<{ fileId: string; uploadId: string; partUrls: string[] }> {
  const res = await fetch(`${API_BASE}/files/upload`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${args.token}`,
    },
    body: JSON.stringify({
      fileName: args.fileName,
      fileSize: args.fileSize,
      contentType: args.contentType || "application/octet-stream",
      folderId: args.folderId || null,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}

function uploadPart(args: {
  chunk: Blob;
  url: string;
  onProgress: (pct: number) => void;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        args.onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Part upload failed: ${xhr.status}`));
      }
    });

    xhr.addEventListener("error", () => reject(new Error("Part upload network error")));
    xhr.open("PUT", args.url);
    xhr.send(args.chunk);
  });
}

export async function uploadMultipart(args: {
  file: File;
  fileId: string;
  uploadId: string;
  partUrls: string[];
  onProgress: (pct: number) => void;
  onPartDone?: (partNumber: number) => void;
}): Promise<void> {
  const totalParts = args.partUrls.length;

  // Load saved progress from localStorage
  const savedKey = `zap_mp_${args.fileId}`;
  const savedRaw = localStorage.getItem(savedKey);
  const completedParts: Set<number> = savedRaw
    ? new Set(JSON.parse(savedRaw))
    : new Set();

  for (let i = 0; i < totalParts; i++) {
    const partNumber = i + 1;

    if (completedParts.has(partNumber)) {
      // Already uploaded this part, count it as 100% done
      args.onProgress(Math.round((completedParts.size / totalParts) * 100));
      continue;
    }

    const start = i * PART_SIZE;
    const end = Math.min(start + PART_SIZE, args.file.size);
    const chunk = args.file.slice(start, end);

    // Retry up to 3 times per part
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await uploadPart({
          chunk,
          url: args.partUrls[i],
          onProgress: (partPct) => {
            const done = completedParts.size;
            const overall = ((done + partPct / 100) / totalParts) * 100;
            args.onProgress(Math.round(overall));
          },
        });
        lastError = null;
        break;
      } catch (err) {
        lastError = err as Error;
        // Brief pause before retry
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      }
    }

    if (lastError) throw lastError;

    completedParts.add(partNumber);
    localStorage.setItem(savedKey, JSON.stringify([...completedParts]));
    args.onPartDone?.(partNumber);
    args.onProgress(Math.round((completedParts.size / totalParts) * 100));
  }

  localStorage.removeItem(savedKey);
}

export async function confirmUpload(args: {
  fileId: string;
  uploadId: string;
  token: string;
}): Promise<{ fileId: string; message: string }> {
  const res = await fetch(`${API_BASE}/files/confirm`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${args.token}`,
    },
    body: JSON.stringify({ fileId: args.fileId, uploadId: args.uploadId }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}

export async function shareFile(args: {
  fileId: string;
  expiresIn?: number;
  token: string;
}): Promise<{
  fileName: string;
  downloadUrl: string;
  token: string;
  expiresAt: string;
}> {
  const params = new URLSearchParams();
  if (args.expiresIn) params.set("expiresIn", String(args.expiresIn));

  const res = await fetch(`${API_BASE}/files/share/${args.fileId}?${params}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${args.token}` },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}

export interface StoredFile {
  id: string;
  name: string;
  size: number;
  downloads: number;
  date: string;
  expiresAt: string;
  url: string;
  folderId?: string;
}

// ItemDto from API - can be either folder or file
type ItemDto = 
  | { folder: FolderItem }
  | { file: StoredFile };

export async function getFiles(args: {
  token: string;
  folderId?: string;
}): Promise<{ items: ItemDto[] }> {
  const params = new URLSearchParams();
  if (args.folderId) params.set("folderId", args.folderId);

  const res = await fetch(`${API_BASE}/files?${params}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${args.token}` },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}

// ============ Auth API ============

export async function sendVerificationCode(args: {
  email: string;
}): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/auth/send-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: args.email }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}

export async function verifyEmail(args: {
  email: string;
  code: string;
}): Promise<{ token: string; email: string }> {
  const res = await fetch(`${API_BASE}/auth/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: args.email, code: args.code }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }

  return res.json();
}