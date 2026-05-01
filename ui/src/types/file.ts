export interface StoredFile {
  id: string;
  name: string;
  size: number;
  downloads: number;
  date: Date;
  expiresAt: number;
  url: string;
  folderId?: string;
}

export interface FolderItem {
  id: string;
  name: string;
  createdAt: string;
}

export interface StagedFile {
  name: string;
  size: number;
  raw: File;
}

// Union type for combined file/folder list items
export type FileItem = StoredFile;
export type DashboardItem = FolderItem | StoredFile;

export function isFolder(item: DashboardItem): item is FolderItem {
  return 'createdAt' in item && !('size' in item);
}