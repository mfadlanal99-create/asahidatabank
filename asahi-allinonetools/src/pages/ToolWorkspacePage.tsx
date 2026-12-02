import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileText,
  FlaskConical,
  Loader2,
  PenTool,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { getToolById } from '@/data/toolsCatalog';
import {
  blobToFile,
  executeTool,
  formatBytes,
  getRecommendedChainTools,
} from '@/engines';
import { inspectPdfFormFields, type InspectedFormField } from '@/engines/editEngine';
import { downloadResultBlob } from '@/utils/pdfRender';
import { generateSampleFiles } from '@/utils/sampleGenerator';
import { ToolIcon } from '@/components/Navbar';
import { PdfPreviewGrid, type PreviewGridMode } from '@/components/PdfPreviewGrid';
import { SignatureModal } from '@/components/SignatureModal';
import type {
  AnnotationItem,
  PageConfigItem,
  ToolDefinition,
  ToolExecutionResult,
  ToolId,
} from '@/types/tools';

function buildDefaultOptions(tool: ToolDefinition): Record<string, any> {
  const defaults: Record<string, any> = {};
  for (const field of tool.optionsSchema) {
    defaults[field.key] = field.defaultValue;
  }
  return defaults;
}

function getPreviewGridMode(toolId: ToolId): PreviewGridMode | null {
  switch (toolId) {
    case 'organize-pdf':
      return 'organize';
    case 'rotate-pdf':
      return 'rotate';
    case 'remove-pages':
      return 'remove';
    case 'extract-pages':
      return 'extract';
    case 'edit-pdf':
      return 'annotate';
    case 'redact-pdf':
      return 'redact';
    case 'split-pdf':
    case 'sign-pdf':
    case 'pdf-forms':
    case 'compress-pdf':
    case 'repair-pdf':
    case 'ocr-pdf':
    case 'unlock-pdf':
    case 'protect-pdf':
    case 'pdf-to-jpg':
    case 'pdf-to-word':
    case 'pdf-to-powerpoint':
    case 'pdf-to-excel':
    case 'pdf-to-pdfa':
    case 'ai-summarizer':
    case 'translate-pdf':
    case 'pdf-to-markdown':
    case 'page-numbers':
    case 'watermark-pdf':
      return 'view';
    case 'crop-pdf':
      return 'crop';
    default:
      return null;
  }
}

export const ToolWorkspacePage: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const tool = toolId ? getToolById(toolId) : undefined;

  const [files, setFiles] = useState<File[]>([]);
  const [options, setOptions] = useState<Record<string, any>>({});
  const [pageConfigs, setPageConfigs] = useState<PageConfigItem[]>([]);
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);

  const [activeAnnotationType, setActiveAnnotationType] =
    useState<AnnotationItem['type']>('text');

  const [inlineHtmlMode, setInlineHtmlMode] = useState(false);
  const [qrPreviewDataUrl, setQrPreviewDataUrl] = useState<string | null>(null);
  const [detectedFormFields, setDetectedFormFields] = useState<InspectedFormField[]>([]);

  // Camera capture for scan-to-pdf
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [result, setResult] = useState<ToolExecutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset workspace when switching tools (and accept optional chainedFile from navigation state)
  useEffect(() => {
    stopCamera();
    if (!tool) return;

    setOptions(buildDefaultOptions(tool));
    setPageConfigs([]);
    setAnnotations([]);
    setResult(null);
    setError(null);
    setProgress(0);
    setProgressText('');
    setInlineHtmlMode(false);
    setCameraError(null);
    setDetectedFormFields([]);

    const navState = location.state as { chainedFile?: File } | null;
    if (navState?.chainedFile instanceof File) {
      setFiles([navState.chainedFile]);
      navigate(location.pathname, { replace: true, state: null });
    } else {
      setFiles([]);
    }
  }, [toolId]);

  // Live QR preview for qr-label-pdf
  useEffect(() => {
    if (!tool || tool.id !== 'qr-label-pdf') {
      setQrPreviewDataUrl(null);
      return;
    }
    const payload = String(
      options.qrPayload || 'https://www.amfg.co.id/asset/AMFG-F3-FLT-0084'
    );
    let cancelled = false;
    QRCode.toDataURL(payload, { width: 220, margin: 1 })
      .then((url) => {
        if (!cancelled) setQrPreviewDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrPreviewDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [tool?.id, options.qrPayload]);

  // Cleanup webcam on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser camera API is unavailable in this environment.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `${err.message} — Use "Load Sample Asahimas File" or upload an inspection image instead.`
          : 'Camera unavailable.'
      );
    }
  };

  const captureCameraFrame = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const captured = new File([blob], `Asahimas_Scan_${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        setFiles((prev) => [...prev, captured]);
        stopCamera();
      },
      'image/jpeg',
      0.92
    );
  };

  const imageFileUrls = useMemo(() => {
    return files
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => ({ name: f.name, size: f.size, url: URL.createObjectURL(f) }));
  }, [files]);

  useEffect(() => {
    return () => {
      imageFileUrls.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [imageFileUrls]);

  if (!tool) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <AlertCircle className="mx-auto h-12 w-12 text-[#E5322D]" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
            Tool Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            The tool "{toolId}" is not registered in the Asahimas catalog.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E5322D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C8231E]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All 36 Tools</span>
          </Link>
        </div>
      </div>
    );
  }

  const handleFilesAdded = (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    if (arr.length === 0) return;
    setError(null);
    setResult(null);

    if (tool.multipleFiles) {
      setFiles((prev) => [...prev, ...arr]);
    } else {
      setFiles([arr[0]]);
    }
  };

  const handleLoadSample = async () => {
    setIsLoadingSample(true);
    setError(null);
    setResult(null);
    try {
      const sampleFiles = await generateSampleFiles(tool.sampleType, tool.id);
      setFiles(tool.multipleFiles ? sampleFiles : [sampleFiles[0]]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate sample file.');
    } finally {
      setIsLoadingSample(false);
    }
  };

  const moveFile = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setFiles(next);
  };

  const removeFileAt = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPageConfigs([]);
    setAnnotations([]);
  };

  const handleOptionChange = (key: string, value: any) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const handleExecute = async () => {
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(5);
    setProgressText('Starting client-side engine...');

    try {
      const execResult = await executeTool({
        toolId: tool.id,
        files,
        options,
        pageConfigs: pageConfigs.length > 0 ? pageConfigs : undefined,
        annotations: annotations.length > 0 ? annotations : undefined,
        signatureDataUrl: signatureDataUrl ?? undefined,
        onProgress: (pct, msg) => {
          setProgress(pct);
          setProgressText(msg);
        },
      });
      setProgress(100);
      setProgressText('Complete!');
      setResult(execResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyPreviewText = async () => {
    if (!result?.previewText) return;
    try {
      await navigator.clipboard.writeText(result.previewText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1800);
    } catch {
      // Fallback ignore
    }
  };

  const handleChainToTool = (nextToolId: ToolId) => {
    if (!result) return;
    const chainedFile = blobToFile(result.blob, result.fileName, result.mimeType);
    navigate(`/tool/${nextToolId}`, { state: { chainedFile } });
  };

  const isZeroFileReady =
    tool.id === 'qr-label-pdf' || (tool.id === 'html-to-pdf' && inlineHtmlMode);
  const showWorkspace = files.length > 0 || isZeroFileReady;
  const gridMode = getPreviewGridMode(tool.id);
  const primaryPdfFile =
    files[0] &&
    (files[0].type === 'application/pdf' || files[0].name.toLowerCase().endsWith('.pdf'))
      ? files[0]
      : null;

  // Dynamically inspect AcroForm fields whenever pdf-forms has a PDF loaded
  useEffect(() => {
    if (!tool || tool.id !== 'pdf-forms' || !primaryPdfFile) {
      setDetectedFormFields([]);
      return;
    }
    let cancelled = false;
    inspectPdfFormFields(primaryPdfFile).then((fields) => {
      if (cancelled) return;
      setDetectedFormFields(fields);
      if (fields.length > 0) {
        setOptions((prev) => {
          const next = { ...prev };
          for (const f of fields) {
            const key = `field_${f.name}`;
            if (next[key] === undefined) {
              next[key] = f.value;
            }
          }
          return next;
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [tool?.id, primaryPdfFile]);

  const sizeDiffPercent =
    result && result.originalSizeBytes > 0
      ? Math.round(
          ((result.originalSizeBytes - result.outputSizeBytes) / result.originalSizeBytes) * 100
        )
      : null;

  const recommendedNextTools = result
    ? getRecommendedChainTools(result.mimeType, tool.id)
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Breadcrumb + Tool Title Banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            to="/"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800"
            title="Back to All Tools"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm"
            style={{ backgroundColor: `${tool.accentColor}18`, color: tool.accentColor }}
          >
            <ToolIcon name={tool.iconName} className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {tool.title}
              </h1>
              {tool.badge && (
                <span className="rounded-full bg-[#0F4C81]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0F4C81] dark:bg-blue-950/70 dark:text-blue-300">
                  {tool.badge}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{tool.shortDesc}</p>
          </div>
        </div>

        {showWorkspace && !result && (
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={isLoadingSample}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F4C81] shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-blue-300 dark:hover:bg-slate-800"
          >
            {isLoadingSample ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FlaskConical className="h-3.5 w-3.5" />
            )}
            <span>Load Sample Asahimas File</span>
          </button>
        )}
      </div>

      {/* Hidden File Picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept={tool.acceptMime}
        multiple={tool.multipleFiles}
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleFilesAdded(e.target.files);
          e.target.value = '';
        }}
      />

      {/* ===================== STATE 1: EMPTY / UPLOAD ===================== */}
      {!showWorkspace && !result && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files) handleFilesAdded(e.dataTransfer.files);
          }}
          className={`mx-auto mt-6 max-w-3xl rounded-3xl border-2 border-dashed p-10 text-center transition-all sm:p-14 ${
            isDragging
              ? 'border-[#E5322D] bg-red-50/70 dark:bg-red-950/20'
              : 'border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-[#111827]'
          }`}
        >
          <div
            className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${tool.accentColor}18`, color: tool.accentColor }}
          >
            <Upload className="h-8 w-8" />
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Drop your {tool.acceptedExtensions.join(', ')} file{tool.multipleFiles ? 's' : ''} here
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Processed 100% locally in your browser — files never touch an external server.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#E5322D] px-7 py-4 text-base font-bold text-white shadow-lg shadow-red-500/20 transition-transform hover:scale-[1.02] hover:bg-[#C8231E]"
            >
              <Upload className="h-5 w-5" />
              <span>Select {tool.multipleFiles ? 'Files' : 'File'}</span>
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              disabled={isLoadingSample}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#0F4C81]/30 bg-[#0F4C81]/5 px-6 py-4 text-sm font-bold text-[#0F4C81] transition-colors hover:bg-[#0F4C81]/10 dark:border-blue-400/30 dark:bg-blue-950/40 dark:text-blue-300"
            >
              {isLoadingSample ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FlaskConical className="h-4 w-4" />
              )}
              <span>Load Sample Asahimas File</span>
            </button>
          </div>

          {/* Extra mode helpers for Scan-to-PDF and HTML-to-PDF */}
          {tool.id === 'scan-to-pdf' && (
            <div className="mt-5">
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Camera className="h-4 w-4 text-[#E5322D]" />
                <span>Capture Scan via Webcam</span>
              </button>
            </div>
          )}

          {tool.id === 'html-to-pdf' && (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setInlineHtmlMode(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Code2 className="h-4 w-4 text-[#0F4C81]" />
                <span>Write / Paste HTML Markup Directly (No File Needed)</span>
              </button>
            </div>
          )}

          {/* Live Webcam Capture Box inside empty state */}
          {cameraActive && (
            <div className="mx-auto mt-6 max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-3 text-left">
              <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-xl" />
              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={captureCameraFrame}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5322D] px-4 py-2 text-xs font-bold text-white"
                >
                  <Camera className="h-4 w-4" />
                  <span>Capture Page</span>
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-xl bg-slate-700 px-3 py-2 text-xs font-semibold text-white"
                >
                  Close Camera
                </button>
              </div>
            </div>
          )}

          {cameraError && (
            <p className="mx-auto mt-4 max-w-md rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              {cameraError}
            </p>
          )}
        </div>
      )}

      {/* ===================== STATE 2: LOADED WORKSPACE ===================== */}
      {showWorkspace && !result && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left / Center File & Preview Column */}
          <div className="space-y-4 lg:col-span-8">
            {/* Uploaded File Queue Bar */}
            {files.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Input File{files.length > 1 ? 's' : ''} ({files.length})
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    {tool.id === 'scan-to-pdf' && !cameraActive && (
                      <button
                        type="button"
                        onClick={startCamera}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Camera className="h-3.5 w-3.5 text-[#E5322D]" />
                        <span>Webcam</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{tool.multipleFiles ? 'Add Files' : 'Replace File'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFiles([]);
                        setPageConfigs([]);
                        setAnnotations([]);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-[#E5322D] dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {files.map((f, idx) => (
                    <div
                      key={`${f.name}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F4C81]/10 text-xs font-bold text-[#0F4C81] dark:bg-blue-950/60 dark:text-blue-300">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {f.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatBytes(f.size)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {tool.multipleFiles && files.length > 1 && (
                          <>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveFile(idx, -1)}
                              title="Move Up"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === files.length - 1}
                              onClick={() => moveFile(idx, 1)}
                              title="Move Down"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => removeFileAt(idx)}
                          title="Remove file"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#E5322D] dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Webcam capture card when triggered inside loaded scan-to-pdf */}
            {cameraActive && (
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4">
                <video ref={videoRef} autoPlay playsInline muted className="max-h-72 w-full rounded-xl object-contain" />
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={captureCameraFrame}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5322D] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Capture Scan Frame</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-xl bg-slate-700 px-3 py-2 text-xs font-semibold text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Edit PDF Annotation Toolbar */}
            {tool.id === 'edit-pdf' && primaryPdfFile && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                    Click-to-Place Tool:
                  </span>
                  {(
                    [
                      { id: 'text', label: 'Text Stamp' },
                      { id: 'highlight', label: 'Highlight' },
                      { id: 'rect', label: 'Rectangle' },
                      { id: 'signature', label: 'Signature' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveAnnotationType(item.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                        activeAnnotationType === item.id
                          ? 'bg-[#E5322D] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {activeAnnotationType === 'signature' && (
                    <button
                      type="button"
                      onClick={() => setIsSignatureModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F4C81] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <PenTool className="h-3.5 w-3.5" />
                      <span>{signatureDataUrl ? 'Edit Signature' : 'Draw Signature'}</span>
                    </button>
                  )}
                  {annotations.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAnnotations([])}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                    >
                      Clear Markers ({annotations.length})
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Compare PDF Side-by-Side Cards */}
            {tool.id === 'compare-pdf' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  Side-by-Side Comparison Inputs
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[0, 1].map((slot) => {
                    const f = files[slot];
                    return (
                      <div
                        key={slot}
                        className={`rounded-xl border p-4 ${
                          f
                            ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/20'
                            : 'border-dashed border-amber-300 bg-amber-50/40 dark:border-amber-800 dark:bg-amber-950/20'
                        }`}
                      >
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {slot === 0 ? 'Document A (Baseline)' : 'Document B (Revised)'}
                        </p>
                        {f ? (
                          <div className="mt-2">
                            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                              {f.name}
                            </p>
                            <p className="text-xs text-slate-500">{formatBytes(f.size)}</p>
                          </div>
                        ) : (
                          <div className="mt-2">
                            <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                              Waiting for 2nd PDF to compare...
                            </p>
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="mt-2 rounded-lg bg-[#0F4C81] px-3 py-1.5 text-xs font-bold text-white"
                            >
                              Add 2nd PDF
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Interactive PDF Page Grid */}
            {primaryPdfFile && gridMode && (
              <PdfPreviewGrid
                file={primaryPdfFile}
                mode={gridMode}
                pageConfigs={pageConfigs}
                onChangePageConfigs={setPageConfigs}
                annotations={annotations}
                onChangeAnnotations={setAnnotations}
                activeAnnotationType={activeAnnotationType}
                activeAnnotationText={String(options.annotationText || 'Verified OK')}
                activeAnnotationColor={String(options.color || '#E5322D')}
                activeAnnotationFontSize={Number(options.fontSize || 13)}
                signatureDataUrl={signatureDataUrl}
                cropMargins={
                  gridMode === 'crop'
                    ? {
                        top: Number(options.topMargin || 0),
                        bottom: Number(options.bottomMargin || 0),
                        left: Number(options.leftMargin || 0),
                        right: Number(options.rightMargin || 0),
                      }
                    : undefined
                }
              />
            )}

            {/* Image Gallery Preview for Image Tools */}
            {imageFileUrls.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  Loaded Images ({imageFileUrls.length})
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {imageFileUrls.map((img, i) => (
                    <div
                      key={`${img.name}-${i}`}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <img
                        src={img.url}
                        alt={img.name}
                        className="h-36 w-full object-cover"
                      />
                      <div className="px-2.5 py-2">
                        <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {img.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{formatBytes(img.size)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Asahimas QR Asset Label Preview Card */}
            {tool.id === 'qr-label-pdf' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <QrCode className="h-5 w-5 text-[#F97316]" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Live Asahimas QR Asset Label Preview ({options.copies || '12'} per A4 Sheet)
                    </h3>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    Ready — No File Required
                  </span>
                </div>

                <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-slate-300 bg-white shadow-md">
                  <div className="border-b-2 border-[#E5322D] bg-[#0F4C81] px-4 py-2 text-xs font-bold tracking-wide text-white">
                    PT ASAHIMAS FLAT GLASS TBK
                  </div>
                  <div className="flex items-center gap-4 p-4">
                    {qrPreviewDataUrl ? (
                      <img
                        src={qrPreviewDataUrl}
                        alt="Live QR preview"
                        className="h-24 w-24 shrink-0 rounded border border-slate-200 p-1"
                      />
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-100 text-xs text-slate-400">
                        QR
                      </div>
                    )}
                    <div className="min-w-0 space-y-1 text-left">
                      <p className="truncate font-mono text-sm font-extrabold text-[#0F4C81]">
                        {String(options.assetId || 'AMFG-F3-FLT-0084')}
                      </p>
                      <p className="truncate text-xs text-slate-700">
                        <span className="font-semibold">Area:</span>{' '}
                        {String(options.plantArea || 'Float Furnace F3 - Cikampek')}
                      </p>
                      <p className="truncate text-xs text-slate-700">
                        <span className="font-semibold">QC:</span>{' '}
                        {String(options.inspector || 'QA Automation Team')}
                      </p>
                      <p className="truncate font-mono text-[10px] text-slate-400">
                        {String(options.qrPayload || 'https://www.amfg.co.id/asset/AMFG-F3-FLT-0084')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Direct HTML Mode Preview Card */}
            {tool.id === 'html-to-pdf' && files.length === 0 && inlineHtmlMode && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Direct HTML Source Mode
                  </h3>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-semibold text-[#0F4C81] hover:underline dark:text-blue-400"
                  >
                    Or Upload .html File
                  </button>
                </div>
                <p className="mb-3 text-xs text-slate-500">
                  Edit the HTML markup in the right sidebar (or below) and click "{tool.actionButtonLabel}".
                </p>
                <textarea
                  rows={10}
                  value={String(options.htmlContent || '')}
                  onChange={(e) => handleOptionChange('htmlContent', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            )}
          </div>

          {/* Right Configuration & Action Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {tool.title} Options
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure parameters then execute locally.
                </p>
              </div>

              {/* Signature Pad Launcher for sign-pdf */}
              {tool.id === 'sign-pdf' && (
                <div className="rounded-xl border border-[#0F4C81]/20 bg-blue-50/40 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/20">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F4C81] dark:text-blue-300">
                      Digital Signature Image
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSignatureModalOpen(true)}
                      className="rounded-lg bg-[#0F4C81] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0B3A63]"
                    >
                      {signatureDataUrl ? 'Change Signature' : 'Draw / Type Signature'}
                    </button>
                  </div>
                  {signatureDataUrl ? (
                    <div className="mt-2.5 flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2">
                      <img
                        src={signatureDataUrl}
                        alt="Active signature"
                        className="max-h-16 object-contain"
                      />
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      Optional: draw/type a custom signature, or auto-generate from Signer Full Name.
                    </p>
                  )}
                </div>
              )}

              {/* Dynamic Detected AcroForm Fields for Any Uploaded PDF */}
              {tool.id === 'pdf-forms' && detectedFormFields.length > 0 && (
                <div className="space-y-3 rounded-xl border border-purple-200 bg-purple-50/40 p-3.5 dark:border-purple-900/50 dark:bg-purple-950/20">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                    Detected PDF Form Fields ({detectedFormFields.length})
                  </p>
                  {detectedFormFields.map((f) => {
                    const key = `field_${f.name}`;
                    const val = options[key] ?? f.value;
                    if (f.kind === 'checkbox') {
                      return (
                        <label
                          key={f.name}
                          className="flex items-center justify-between gap-2 text-xs font-medium text-slate-800 dark:text-slate-200"
                        >
                          <span className="truncate">{f.name}</span>
                          <input
                            type="checkbox"
                            checked={Boolean(val)}
                            onChange={(e) => handleOptionChange(key, e.target.checked)}
                            className="rounded accent-[#E5322D]"
                          />
                        </label>
                      );
                    }
                    if (f.kind === 'dropdown' && f.options && f.options.length > 0) {
                      return (
                        <div key={f.name}>
                          <label className="mb-1 block truncate text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            {f.name}
                          </label>
                          <select
                            value={String(val)}
                            onChange={(e) => handleOptionChange(key, e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          >
                            {f.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    }
                    return (
                      <div key={f.name}>
                        <label className="mb-1 block truncate text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {f.name}
                        </label>
                        <input
                          type="text"
                          value={String(val)}
                          onChange={(e) => handleOptionChange(key, e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Dynamic Options Schema Fields */}
              <div className="space-y-4">
                {tool.optionsSchema.map((field) => {
                  const value = options[field.key] ?? field.defaultValue;

                  if (field.type === 'boolean') {
                    const checked = Boolean(value);
                    return (
                      <div key={field.key} className="flex items-start justify-between gap-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {field.label}
                          </label>
                          {field.helpText && (
                            <p className="mt-0.5 text-[11px] text-slate-400">{field.helpText}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={checked}
                          onClick={() => handleOptionChange(field.key, !checked)}
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                            checked ? 'bg-[#E5322D]' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              checked ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  }

                  if (field.type === 'select') {
                    return (
                      <div key={field.key}>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {field.label}
                        </label>
                        <select
                          value={String(value)}
                          onChange={(e) => handleOptionChange(field.key, e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          {field.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {field.helpText && (
                          <p className="mt-1 text-[11px] text-slate-400">{field.helpText}</p>
                        )}
                      </div>
                    );
                  }

                  if (field.type === 'textarea') {
                    return (
                      <div key={field.key}>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {field.label}
                        </label>
                        <textarea
                          rows={4}
                          value={String(value)}
                          placeholder={field.placeholder}
                          onChange={(e) => handleOptionChange(field.key, e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                        {field.helpText && (
                          <p className="mt-1 text-[11px] text-slate-400">{field.helpText}</p>
                        )}
                      </div>
                    );
                  }

                  if (field.type === 'range') {
                    return (
                      <div key={field.key}>
                        <div className="mb-1 flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {field.label}
                          </label>
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {value}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={field.min ?? 0}
                          max={field.max ?? 1}
                          step={field.step ?? 0.05}
                          value={Number(value)}
                          onChange={(e) => handleOptionChange(field.key, Number(e.target.value))}
                          className="w-full accent-[#E5322D]"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'color') {
                    return (
                      <div key={field.key} className="flex items-center justify-between gap-3">
                        <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {field.label}
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-500">{String(value)}</span>
                          <input
                            type="color"
                            value={String(value)}
                            onChange={(e) => handleOptionChange(field.key, e.target.value)}
                            className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-transparent p-0.5 dark:border-slate-700"
                          />
                        </div>
                      </div>
                    );
                  }

                  if (field.type === 'number') {
                    return (
                      <div key={field.key}>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {field.label}
                        </label>
                        <input
                          type="number"
                          min={field.min}
                          max={field.max}
                          step={field.step ?? 1}
                          value={Number(value)}
                          onChange={(e) => handleOptionChange(field.key, Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                        {field.helpText && (
                          <p className="mt-1 text-[11px] text-slate-400">{field.helpText}</p>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div key={field.key}>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={String(value)}
                        placeholder={field.placeholder}
                        onChange={(e) => handleOptionChange(field.key, e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      {field.helpText && (
                        <p className="mt-1 text-[11px] text-slate-400">{field.helpText}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Progress Bar */}
              {isProcessing && (
                <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span className="truncate">{progressText || 'Processing...'}</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-[#E5322D] transition-all duration-200"
                      style={{ width: `${Math.max(5, progress)}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleExecute}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E5322D] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-red-500/20 transition-all hover:bg-[#C8231E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>{tool.actionButtonLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== STATE 3: RESULT VIEW ===================== */}
      {result && (
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-lg dark:border-emerald-900/60 dark:bg-[#111827] sm:p-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Ready for Download!
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    {result.summaryText || `${result.fileName} generated successfully.`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => downloadResultBlob(result.blob, result.fileName, result.mimeType)}
                className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#E5322D] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-500/25 transition-transform hover:scale-[1.02] hover:bg-[#C8231E]"
              >
                <Download className="h-5 w-5" />
                <span>Download {result.fileName}</span>
              </button>
            </div>

            {/* Metrics Strip */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Original Size
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatBytes(result.originalSizeBytes)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Output Size
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatBytes(result.outputSizeBytes)}
                </p>
              </div>
              {sizeDiffPercent !== null && (
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Size Change
                  </p>
                  <p
                    className={`mt-0.5 font-mono text-sm font-bold ${
                      sizeDiffPercent > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {sizeDiffPercent > 0 ? `-${sizeDiffPercent}% smaller` : `${Math.abs(sizeDiffPercent)}%`}
                  </p>
                </div>
              )}
              {result.pageCount !== undefined && (
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Pages
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-slate-800 dark:text-slate-100">
                    {result.pageCount}
                  </p>
                </div>
              )}
              {result.metrics?.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {m.label}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-sm font-bold text-slate-800 dark:text-slate-100">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setResult(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Adjust Options &amp; Re-run</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setFiles([]);
                  setPageConfigs([]);
                  setAnnotations([]);
                  setInlineHtmlMode(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Start Over</span>
              </button>
            </div>
          </div>

          {/* Preview Text Viewer */}
          {result.previewText && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#0F4C81] dark:text-blue-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Extracted / Generated Preview
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPreviewText}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copiedText ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {result.previewText}
              </pre>
            </div>
          )}

          {/* Preview Images Gallery */}
          {result.previewImages && result.previewImages.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                Rendered Output Previews ({result.previewImages.length})
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {result.previewImages.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <img
                      src={imgUrl}
                      alt={`Output preview ${idx + 1}`}
                      className="max-h-64 w-full object-contain bg-white"
                    />
                    <div className="flex items-center justify-between px-3 py-2 text-xs">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        Page / View {idx + 1}
                      </span>
                      <a
                        href={imgUrl}
                        download={`Asahimas_Preview_${idx + 1}.jpg`}
                        className="inline-flex items-center gap-1 font-bold text-[#0F4C81] hover:underline dark:text-blue-400"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Continue to Next Tool Chaining Bar */}
          {recommendedNextTools.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Continue to next tool...
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Pass "{result.fileName}" straight into another tool without downloading first:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {recommendedNextTools.map((nextId) => {
                  const nextDef = getToolById(nextId);
                  if (!nextDef) return null;
                  return (
                    <button
                      key={nextId}
                      type="button"
                      onClick={() => handleChainToTool(nextId)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition-all hover:border-[#E5322D] hover:bg-red-50 hover:text-[#E5322D] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#E5322D]"
                    >
                      <ToolIcon
                        name={nextDef.iconName}
                        className="h-3.5 w-3.5"
                        style={{ color: nextDef.accentColor }}
                      />
                      <span>{nextDef.title}</span>
                      <ArrowRight className="h-3 w-3 opacity-60" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Signature Modal */}
      <SignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        initialName={String(options.signerName || 'Ir. Hendra Wijaya')}
        onSave={(dataUrl) => setSignatureDataUrl(dataUrl)}
      />
    </div>
  );
};
