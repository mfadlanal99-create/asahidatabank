/// <reference types="vite/client" />

export type ToolCategoryId =
  | 'all'
  | 'organize'
  | 'optimize'
  | 'convert-to-pdf'
  | 'convert-from-pdf'
  | 'edit'
  | 'security'
  | 'intelligence'
  | 'factory';

export type ToolId =
  // Organize
  | 'merge-pdf'
  | 'split-pdf'
  | 'remove-pages'
  | 'extract-pages'
  | 'organize-pdf'
  | 'scan-to-pdf'
  // Optimize
  | 'compress-pdf'
  | 'repair-pdf'
  | 'ocr-pdf'
  // Convert to PDF
  | 'jpg-to-pdf'
  | 'word-to-pdf'
  | 'powerpoint-to-pdf'
  | 'excel-to-pdf'
  | 'html-to-pdf'
  // Convert from PDF
  | 'pdf-to-jpg'
  | 'pdf-to-word'
  | 'pdf-to-powerpoint'
  | 'pdf-to-excel'
  | 'pdf-to-pdfa'
  // Edit
  | 'rotate-pdf'
  | 'page-numbers'
  | 'watermark-pdf'
  | 'crop-pdf'
  | 'edit-pdf'
  | 'pdf-forms'
  // Security
  | 'unlock-pdf'
  | 'protect-pdf'
  | 'sign-pdf'
  | 'redact-pdf'
  | 'compare-pdf'
  // Intelligence
  | 'ai-summarizer'
  | 'translate-pdf'
  | 'pdf-to-markdown'
  // Factory
  | 'compress-image'
  | 'convert-image'
  | 'qr-label-pdf';

export interface ToolCategoryMeta {
  id: ToolCategoryId;
  label: string;
  description: string;
  accentColor: string;
}

export interface ToolOptionField {
  key: string;
  label: string;
  type: 'select' | 'text' | 'number' | 'boolean' | 'color' | 'textarea' | 'range';
  defaultValue: string | number | boolean;
  options?: { label: string; value: string }[];
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  helpText?: string;
}

export interface ToolDefinition {
  id: ToolId;
  title: string;
  shortDesc: string;
  category: Exclude<ToolCategoryId, 'all'>;
  iconName: string;
  accentColor: string;
  badge?: 'Popular' | 'New!' | 'AI' | 'Asahimas';
  acceptedExtensions: string[];
  acceptMime: string;
  multipleFiles: boolean;
  actionButtonLabel: string;
  outputExtension: string;
  sampleType: 'pdf' | 'multi-pdf' | 'docx' | 'xlsx' | 'pptx' | 'image' | 'html';
  optionsSchema: ToolOptionField[];
}

export interface PageConfigItem {
  originalPageNumber: number;
  rotation: number;
  deleted?: boolean;
  selected?: boolean;
}

export interface AnnotationItem {
  id: string;
  pageNumber: number;
  type: 'text' | 'rect' | 'highlight' | 'signature';
  xPercent: number;
  yPercent: number;
  widthPercent?: number;
  heightPercent?: number;
  text?: string;
  color?: string;
  fontSize?: number;
  imageDataUrl?: string;
}

export interface ToolExecutionInput {
  toolId: ToolId;
  files: File[];
  options: Record<string, any>;
  pageConfigs?: PageConfigItem[];
  annotations?: AnnotationItem[];
  signatureDataUrl?: string;
  onProgress?: (percent: number, statusText: string) => void;
}

export interface ToolExecutionResult {
  blob: Blob;
  fileName: string;
  mimeType: string;
  originalSizeBytes: number;
  outputSizeBytes: number;
  pageCount?: number;
  summaryText?: string;
  previewText?: string;
  previewImages?: string[];
  metrics?: { label: string; value: string }[];
}

export interface CustomWorkflow {
  id: string;
  name: string;
  description: string;
  steps: { toolId: ToolId; options: Record<string, any> }[];
  createdAt: string;
}
