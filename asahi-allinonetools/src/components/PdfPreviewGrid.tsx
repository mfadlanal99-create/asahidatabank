import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Loader2,
  MousePointerClick,
  RotateCcw,
  RotateCw,
  Square,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { getPdfPageCount, renderAllPdfPages, type RenderedPdfPage } from '@/utils/pdfRender';
import type { AnnotationItem, PageConfigItem } from '@/types/tools';

export type PreviewGridMode =
  | 'view'
  | 'organize'
  | 'rotate'
  | 'remove'
  | 'extract'
  | 'crop'
  | 'annotate'
  | 'redact';

export interface PdfPreviewGridProps {
  file: File;
  mode: PreviewGridMode;
  pageConfigs: PageConfigItem[];
  onChangePageConfigs: (configs: PageConfigItem[]) => void;
  annotations?: AnnotationItem[];
  onChangeAnnotations?: (annotations: AnnotationItem[]) => void;
  activeAnnotationType?: AnnotationItem['type'];
  activeAnnotationText?: string;
  activeAnnotationColor?: string;
  activeAnnotationFontSize?: number;
  signatureDataUrl?: string | null;
  cropMargins?: { top: number; bottom: number; left: number; right: number };
  onPageCountLoaded?: (count: number) => void;
}

const MAX_RENDER_PAGES = 30;

export const PdfPreviewGrid: React.FC<PdfPreviewGridProps> = ({
  file,
  mode,
  pageConfigs,
  onChangePageConfigs,
  annotations = [],
  onChangeAnnotations,
  activeAnnotationType = 'text',
  activeAnnotationText = 'Verified OK',
  activeAnnotationColor = '#E5322D',
  activeAnnotationFontSize = 13,
  signatureDataUrl,
  cropMargins,
  onPageCountLoaded,
}) => {
  const [renderedPages, setRenderedPages] = useState<RenderedPdfPage[]>([]);
  const [totalPageCount, setTotalPageCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRenderError(null);

    (async () => {
      try {
        const count = await getPdfPageCount(file);
        if (cancelled) return;
        setTotalPageCount(count);
        onPageCountLoaded?.(count);

        const pages = await renderAllPdfPages(file, MAX_RENDER_PAGES, 0.72);
        if (cancelled) return;
        setRenderedPages(pages);

        // Initialize pageConfigs for every page in document
        const freshConfigs: PageConfigItem[] = Array.from({ length: count }, (_, idx) => ({
          originalPageNumber: idx + 1,
          rotation: 0,
          deleted: false,
          selected: idx === 0 && mode === 'extract',
        }));
        onChangePageConfigs(freshConfigs);
      } catch (err) {
        if (!cancelled) {
          setRenderError(err instanceof Error ? err.message : 'Unable to preview PDF pages.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file]);

  const pageThumbMap = new Map<number, RenderedPdfPage>();
  for (const p of renderedPages) {
    pageThumbMap.set(p.pageNumber, p);
  }

  const updateConfigAt = (idx: number, patch: Partial<PageConfigItem>) => {
    const next = pageConfigs.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChangePageConfigs(next);
  };

  const rotatePageAt = (idx: number, delta: number) => {
    const cur = pageConfigs[idx];
    if (!cur) return;
    const nextAngle = (((cur.rotation + delta) % 360) + 360) % 360;
    updateConfigAt(idx, { rotation: nextAngle });
  };

  const movePage = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= pageConfigs.length) return;
    const next = [...pageConfigs];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    onChangePageConfigs(next);
  };

  const handleSelectAll = (selected: boolean) => {
    onChangePageConfigs(pageConfigs.map((c) => ({ ...c, selected })));
  };

  const handlePageClickForAnnotation = (
    e: React.MouseEvent<HTMLDivElement>,
    pageNumber: number
  ) => {
    if ((mode !== 'annotate' && mode !== 'redact') || !onChangeAnnotations) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const xPercent = Math.max(2, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPercent = Math.max(2, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));

    const newItem: AnnotationItem =
      mode === 'redact'
        ? {
            id: `red-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            pageNumber,
            type: 'rect',
            xPercent: Math.max(1, xPercent - 9),
            yPercent: Math.max(1, yPercent - 2.5),
            widthPercent: 22,
            heightPercent: 5,
            color: '#000000',
          }
        : {
            id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            pageNumber,
            type: activeAnnotationType,
            xPercent,
            yPercent,
            widthPercent: activeAnnotationType === 'signature' ? 26 : 22,
            heightPercent: activeAnnotationType === 'signature' ? 10 : 6,
            text:
              activeAnnotationType === 'text'
                ? activeAnnotationText || 'Verified OK'
                : undefined,
            color: activeAnnotationType === 'highlight' ? '#FACC15' : activeAnnotationColor,
            fontSize: activeAnnotationFontSize,
            imageDataUrl:
              activeAnnotationType === 'signature' ? signatureDataUrl ?? undefined : undefined,
          };

    onChangeAnnotations([...annotations, newItem]);
  };

  const removeAnnotation = (id: string) => {
    if (!onChangeAnnotations) return;
    onChangeAnnotations(annotations.filter((a) => a.id !== id));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#111827]">
        <Loader2 className="h-8 w-8 animate-spin text-[#E5322D]" />
        <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
          Rendering interactive page thumbnails locally...
        </p>
      </div>
    );
  }

  if (renderError) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
        Preview notice: {renderError}. You can still execute the tool directly using the options panel.
      </div>
    );
  }

  const displayedConfigs = pageConfigs.slice(0, MAX_RENDER_PAGES);

  return (
    <div className="space-y-3">
      {/* Contextual Grid Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
          <span>
            {totalPageCount} page{totalPageCount === 1 ? '' : 's'} loaded
          </span>
          {totalPageCount > MAX_RENDER_PAGES && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Showing first {MAX_RENDER_PAGES} thumbnails (all {totalPageCount} processed)
            </span>
          )}
        </div>

        {mode === 'extract' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectAll(true)}
              className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => handleSelectAll(false)}
              className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              Clear Selection
            </button>
          </div>
        )}

        {(mode === 'annotate' || mode === 'redact') && (
          <div className="flex items-center gap-2 text-[#0F4C81] dark:text-blue-300">
            <MousePointerClick className="h-4 w-4" />
            <span>
              {mode === 'redact'
                ? 'Click anywhere on a page below to place a permanent black redaction box'
                : `Click anywhere on a page below to place "${activeAnnotationType}" annotation`}
            </span>
          </div>
        )}
      </div>

      {/* Thumbnail Grid */}
      <div
        className={`grid gap-4 ${
          mode === 'annotate' || mode === 'redact'
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
        }`}
      >
        {displayedConfigs.map((cfg, idx) => {
          const thumb = pageThumbMap.get(cfg.originalPageNumber);
          const pageAnnotations = annotations.filter(
            (a) => a.pageNumber === cfg.originalPageNumber
          );
          const isQuarterTurn = cfg.rotation === 90 || cfg.rotation === 270;

          return (
            <div
              key={`${cfg.originalPageNumber}-${idx}`}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white p-2.5 shadow-sm transition-all dark:bg-[#111827] ${
                cfg.deleted
                  ? 'border-red-300 bg-red-50/40 opacity-60 dark:border-red-900/60 dark:bg-red-950/20'
                  : cfg.selected
                    ? 'border-[#E5322D] ring-2 ring-[#E5322D]/25 dark:border-[#E5322D]'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              {/* Top Badges & Quick Toggles */}
              <div className="mb-2 flex items-center justify-between gap-1">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {mode === 'organize' && idx + 1 !== cfg.originalPageNumber
                    ? `#${idx + 1} (P${cfg.originalPageNumber})`
                    : `Page ${cfg.originalPageNumber}`}
                </span>

                <div className="flex items-center gap-1">
                  {cfg.rotation !== 0 && (
                    <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                      {cfg.rotation}&deg;
                    </span>
                  )}

                  {mode === 'extract' && (
                    <button
                      type="button"
                      onClick={() => updateConfigAt(idx, { selected: !cfg.selected })}
                      className="rounded p-0.5 text-[#E5322D] hover:bg-red-50 dark:hover:bg-red-950/40"
                      title={cfg.selected ? 'Deselect page' : 'Select page for extraction'}
                    >
                      {cfg.selected ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  )}

                  {(mode === 'remove' || mode === 'organize') && (
                    <button
                      type="button"
                      onClick={() => updateConfigAt(idx, { deleted: !cfg.deleted })}
                      title={cfg.deleted ? 'Restore page' : 'Remove page'}
                      className={`rounded-md p-1 transition-colors ${
                        cfg.deleted
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'text-slate-400 hover:bg-red-50 hover:text-[#E5322D] dark:hover:bg-red-950/40'
                      }`}
                    >
                      {cfg.deleted ? (
                        <Undo2 className="h-3.5 w-3.5" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Thumbnail Image Area */}
              <div
                onClick={() => {
                  if (mode === 'extract') {
                    updateConfigAt(idx, { selected: !cfg.selected });
                  } else if (mode === 'remove') {
                    updateConfigAt(idx, { deleted: !cfg.deleted });
                  } else if (mode === 'rotate') {
                    rotatePageAt(idx, 90);
                  }
                }}
                className={`relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 ${
                  mode === 'extract' || mode === 'remove' || mode === 'rotate' ? 'cursor-pointer' : ''
                }`}
              >
                {thumb ? (
                  <div
                    onClick={(e) => {
                      if (mode === 'annotate' || mode === 'redact') {
                        handlePageClickForAnnotation(e, cfg.originalPageNumber);
                      }
                    }}
                    className={`relative inline-flex max-h-full max-w-full items-center justify-center ${
                      mode === 'annotate' || mode === 'redact' ? 'cursor-crosshair' : ''
                    }`}
                  >
                    <img
                      src={thumb.dataUrl}
                      alt={`Page ${cfg.originalPageNumber}`}
                      className="max-h-full max-w-full select-none object-contain transition-transform duration-200"
                      style={{
                        transform: `rotate(${cfg.rotation}deg) ${
                          isQuarterTurn ? 'scale(0.76)' : 'scale(1)'
                        }`,
                      }}
                    />

                    {/* Visual Crop Margin Preview Overlay */}
                    {mode === 'crop' && cropMargins && (
                      <div
                        className="pointer-events-none absolute border-2 border-dashed border-[#E5322D] bg-transparent shadow-[0_0_0_9999px_rgba(15,23,42,0.28)]"
                        style={{
                          top: `${Math.min(45, (Math.max(0, cropMargins.top) / (thumb.heightPt || 842)) * 100)}%`,
                          bottom: `${Math.min(45, (Math.max(0, cropMargins.bottom) / (thumb.heightPt || 842)) * 100)}%`,
                          left: `${Math.min(45, (Math.max(0, cropMargins.left) / (thumb.widthPt || 595)) * 100)}%`,
                          right: `${Math.min(45, (Math.max(0, cropMargins.right) / (thumb.widthPt || 595)) * 100)}%`,
                        }}
                      />
                    )}

                    {/* Annotation & Redaction Visual Markers */}
                    {(mode === 'annotate' || mode === 'redact') &&
                      pageAnnotations.map((ann) => (
                        <div
                          key={ann.id}
                          onClick={(ev) => ev.stopPropagation()}
                          style={{
                            left: `${ann.xPercent}%`,
                            top: `${ann.yPercent}%`,
                            width: ann.type === 'text' ? 'auto' : `${ann.widthPercent ?? 22}%`,
                            height: ann.type === 'text' ? 'auto' : `${ann.heightPercent ?? 6}%`,
                            backgroundColor:
                              mode === 'redact'
                                ? '#000000'
                                : ann.type === 'highlight'
                                  ? 'rgba(250, 204, 21, 0.45)'
                                  : ann.type === 'rect'
                                    ? 'rgba(229, 50, 45, 0.14)'
                                    : 'rgba(255, 255, 255, 0.92)',
                            borderColor:
                              mode === 'redact' ? '#000000' : ann.color || '#E5322D',
                          }}
                          className="absolute z-10 flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold shadow-sm"
                        >
                          {ann.type === 'text' && (
                            <span style={{ color: ann.color || '#E5322D' }} className="max-w-[120px] truncate">
                              {ann.text}
                            </span>
                          )}
                          {ann.type === 'signature' && (
                            <span className="text-[9px] text-[#0F4C81]">[Signature]</span>
                          )}
                          <button
                            type="button"
                            onClick={() => removeAnnotation(ann.id)}
                            title="Remove marker"
                            className="ml-0.5 rounded-full bg-slate-800/80 p-0.5 text-white hover:bg-red-600"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Page {cfg.originalPageNumber}</span>
                )}

                {cfg.deleted && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-red-600/20">
                    <span className="rounded-lg bg-[#E5322D] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow">
                      Removed
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom Action Bar for Rotate / Organize */}
              {(mode === 'rotate' || mode === 'organize') && (
                <div className="mt-2 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => rotatePageAt(idx, -90)}
                      title="Rotate 90° Left"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => rotatePageAt(idx, 90)}
                      title="Rotate 90° Right"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {mode === 'organize' && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePage(idx, -1)}
                        title="Move Left"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === displayedConfigs.length - 1}
                        onClick={() => movePage(idx, 1)}
                        title="Move Right"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
