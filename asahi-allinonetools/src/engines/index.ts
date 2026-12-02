import { runOrganizeTool } from '@/engines/organizeEngine';
import { runOptimizeTool } from '@/engines/optimizeEngine';
import { runEditTool } from '@/engines/editEngine';
import { runConvertTool } from '@/engines/convertEngine';
import { runSecurityTool } from '@/engines/securityEngine';
import { runIntelligenceTool } from '@/engines/intelligenceEngine';
import { getToolById } from '@/data/toolsCatalog';
import type {
  ToolCategoryId,
  ToolExecutionInput,
  ToolExecutionResult,
  ToolId,
} from '@/types/tools';

type EngineRunner = (input: ToolExecutionInput) => Promise<ToolExecutionResult>;

const TOOL_ENGINE_DISPATCH: Record<ToolId, EngineRunner> = {
  // Organize (6)
  'merge-pdf': runOrganizeTool,
  'split-pdf': runOrganizeTool,
  'remove-pages': runOrganizeTool,
  'extract-pages': runOrganizeTool,
  'organize-pdf': runOrganizeTool,
  'scan-to-pdf': runOrganizeTool,

  // Optimize (3)
  'compress-pdf': runOptimizeTool,
  'repair-pdf': runOptimizeTool,
  'ocr-pdf': runOptimizeTool,

  // Convert to PDF (5)
  'jpg-to-pdf': runConvertTool,
  'word-to-pdf': runConvertTool,
  'powerpoint-to-pdf': runConvertTool,
  'excel-to-pdf': runConvertTool,
  'html-to-pdf': runConvertTool,

  // Convert from PDF (5)
  'pdf-to-jpg': runConvertTool,
  'pdf-to-word': runConvertTool,
  'pdf-to-powerpoint': runConvertTool,
  'pdf-to-excel': runConvertTool,
  'pdf-to-pdfa': runConvertTool,

  // Edit (6)
  'rotate-pdf': runEditTool,
  'page-numbers': runEditTool,
  'watermark-pdf': runEditTool,
  'crop-pdf': runEditTool,
  'edit-pdf': runEditTool,
  'pdf-forms': runEditTool,

  // Security (5)
  'unlock-pdf': runSecurityTool,
  'protect-pdf': runSecurityTool,
  'sign-pdf': runSecurityTool,
  'redact-pdf': runSecurityTool,
  'compare-pdf': runSecurityTool,

  // Intelligence (3)
  'ai-summarizer': runIntelligenceTool,
  'translate-pdf': runIntelligenceTool,
  'pdf-to-markdown': runIntelligenceTool,

  // Factory & Image (3)
  'compress-image': runIntelligenceTool,
  'convert-image': runIntelligenceTool,
  'qr-label-pdf': runIntelligenceTool,
};

const AUTO_OPTIMIZE_PDF_TOOLS = new Set<ToolId>([
  'merge-pdf',
  'split-pdf',
  'remove-pages',
  'extract-pages',
  'organize-pdf',
  'scan-to-pdf',
  'jpg-to-pdf',
  'rotate-pdf',
  'page-numbers',
  'watermark-pdf',
  'crop-pdf',
  'edit-pdf',
  'pdf-forms',
  'sign-pdf',
  'ocr-pdf',
  'compare-pdf',
  'qr-label-pdf',
]);

async function tryLosslessOptimizePdfResult(
  toolId: ToolId,
  result: ToolExecutionResult
): Promise<ToolExecutionResult> {
  if (
    !AUTO_OPTIMIZE_PDF_TOOLS.has(toolId) ||
    result.mimeType !== 'application/pdf' ||
    result.blob.size < 4096
  ) {
    return result;
  }

  try {
    const rawBuf = await result.blob.arrayBuffer();
    const res = await fetch('/api/optimize-pdf?mode=lossless', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.pdf',
      },
      body: rawBuf,
    });
    if (!res.ok) return result;
    const optBuf = await res.arrayBuffer();
    if (optBuf.byteLength > 0 && optBuf.byteLength < result.blob.size) {
      const optBlob = new Blob([optBuf], { type: 'application/pdf' });
      return {
        ...result,
        blob: optBlob,
        outputSizeBytes: optBlob.size,
      };
    }
  } catch {
    // Keep original client-side PDF if local native optimizer is unavailable
  }
  return result;
}

export async function executeTool(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const runner = TOOL_ENGINE_DISPATCH[input.toolId];
  if (!runner) {
    throw new Error(`No engine registered for tool "${input.toolId}".`);
  }
  const result = await runner(input);
  return tryLosslessOptimizePdfResult(input.toolId, result);
}

export function blobToFile(blob: Blob, fileName: string, mimeType?: string): File {
  const resolvedType = mimeType || blob.type || 'application/octet-stream';
  return new File([blob], fileName, { type: resolvedType, lastModified: Date.now() });
}

export function getToolCategoryRoute(toolId: ToolId): string {
  const tool = getToolById(toolId);
  if (!tool) return '/';
  return `/?category=${tool.category}`;
}

export function getCategoryRoute(category: ToolCategoryId): string {
  return category === 'all' ? '/' : `/?category=${category}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getRecommendedChainTools(
  resultMimeType: string,
  currentToolId: ToolId
): ToolId[] {
  const mime = (resultMimeType || '').toLowerCase();

  if (mime.includes('pdf')) {
    const pdfChains: ToolId[] = [
      'compress-pdf',
      'watermark-pdf',
      'page-numbers',
      'sign-pdf',
      'protect-pdf',
      'rotate-pdf',
      'pdf-to-pdfa',
      'ai-summarizer',
      'pdf-to-word',
      'pdf-to-jpg',
    ];
    return pdfChains.filter((id) => id !== currentToolId).slice(0, 6);
  }

  if (mime.startsWith('image/')) {
    const imageChains: ToolId[] = [
      'compress-image',
      'convert-image',
      'jpg-to-pdf',
      'scan-to-pdf',
    ];
    return imageChains.filter((id) => id !== currentToolId);
  }

  const generalChains: ToolId[] = ['merge-pdf', 'compress-pdf', 'qr-label-pdf'];
  return generalChains.filter((id) => id !== currentToolId);
}
