export interface ProjectFile {
  id: string;
  name: string;
  type: 'firebase' | 'admob' | 'other';
  content: Blob; // Stored as Blob in IndexedDB
  size: number;
}

export interface Project {
  id: string;
  name: string;
  html: string;
  createdAt: number;
  updatedAt: number;
  files: ProjectFile[];
}

export interface ProjectMeta {
  id: string;
  name: string;
  updatedAt: number;
}

export type ViewMode = 'editor' | 'assets';