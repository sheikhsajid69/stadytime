// ─── File Extension & Reference Type Enums ───

export const ALLOWED_EXTENSIONS = ['.pdf', '.md', '.xlsx', '.docx', '.pptx'] as const;
export type FileExtension = (typeof ALLOWED_EXTENSIONS)[number];

export const REFERENCE_TYPES = ['video', 'short', 'link'] as const;
export type ReferenceType = (typeof REFERENCE_TYPES)[number];

// ─── Database Entity Types ───

export interface Subject {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  subject_id: string;
  filename: string;
  file_extension: FileExtension;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  subject?: Subject;
}

export interface NewsletterPost {
  id: string;
  title: string;
  body: string;
  published_date: string;
  created_at: string;
  updated_at: string;
}

export interface Reference {
  id: string;
  subject_id: string;
  title: string;
  type: ReferenceType;
  url: string;
  embed_code: string | null;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  subject?: Subject;
}

// ─── Form / Create / Update DTOs ───

export interface CreateSubject {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface UpdateSubject extends Partial<CreateSubject> {}

export interface CreateNewsletterPost {
  title: string;
  body: string;
  published_date?: string;
}

export interface UpdateNewsletterPost extends Partial<CreateNewsletterPost> {}

export interface CreateReference {
  subject_id: string;
  title: string;
  type: ReferenceType;
  url: string;
  embed_code?: string;
  thumbnail_url?: string;
}

export interface UpdateReference extends Partial<CreateReference> {}

// ─── Utility Types ───

export const MIME_MAP: Record<FileExtension, string> = {
  '.pdf': 'application/pdf',
  '.md': 'text/markdown',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

export const EXTENSION_LABELS: Record<FileExtension, string> = {
  '.pdf': 'PDF Document',
  '.md': 'Markdown',
  '.xlsx': 'Excel Spreadsheet',
  '.docx': 'Word Document',
  '.pptx': 'PowerPoint Presentation',
};

export const EXTENSION_COLORS: Record<FileExtension, string> = {
  '.pdf': '#ef4444',
  '.md': '#8b5cf6',
  '.xlsx': '#22c55e',
  '.docx': '#3b82f6',
  '.pptx': '#f97316',
};
