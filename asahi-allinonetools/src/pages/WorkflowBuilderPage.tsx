import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Download,
  FlaskConical,
  Loader2,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Workflow,
} from 'lucide-react';
import { getToolById, TOOLS_CATALOG } from '@/data/toolsCatalog';
import { blobToFile, executeTool, formatBytes } from '@/engines';
import { downloadResultBlob } from '@/utils/pdfRender';
import { generateSampleFiles } from '@/utils/sampleGenerator';
import { ToolIcon } from '@/components/Navbar';
import type {
  CustomWorkflow,
  ToolExecutionResult,
  ToolId,
} from '@/types/tools';

const STORAGE_KEY = 'asahimas_custom_workflows';

const PRESET_WORKFLOWS: CustomWorkflow[] = [
  {
    id: 'preset-qc-pack',
    name: 'Asahimas QC Finalize Pack',
    description:
      'Merge multi-part reports, add page numbers, stamp confidential watermark, compress size, and attach SHA-256 protection.',
    createdAt: '2026-11-24',
    steps: [
      { toolId: 'merge-pdf', options: { addPageBookmarks: true } },
      {
        toolId: 'page-numbers',
        options: {
          position: 'bottom-center',
          format: 'Page {n} of {total}',
          startNumber: 1,
          fontSize: 10,
          marginPt: 24,
          color: '#334155',
        },
      },
      {
        toolId: 'watermark-pdf',
        options: {
          watermarkText: 'ASAHIMAS QC FINAL',
          layout: 'center',
          opacity: 0.2,
          rotation: 40,
          fontSize: 40,
          color: '#0F4C81',
        },
      },
      { toolId: 'compress-pdf', options: { compressionLevel: 'recommended' } },
      {
        toolId: 'protect-pdf',
        options: {
          userPassword: 'Asahimas2026!',
          classificationBanner: 'CONFIDENTIAL - PT ASAHIMAS FLAT GLASS TBK',
          stampBanner: true,
        },
      },
    ],
  },
  {
    id: 'preset-furnace-archive',
    name: 'Furnace Report Archive (PDF/A + Summary)',
    description:
      'Rebuild PDF integrity, convert to ISO 19005-1 PDF/A archival format, and produce an Executive AI Summary brief.',
    createdAt: '2026-11-24',
    steps: [
      { toolId: 'repair-pdf', options: { recoveryMode: 'auto' } },
      {
        toolId: 'pdf-to-pdfa',
        options: {
          conformanceLevel: 'PDF/A-1b',
          documentTitle: 'Asahimas Furnace F3 Archival Record',
        },
      },
      {
        toolId: 'ai-summarizer',
        options: { summaryLength: 'medium', outputFormat: 'pdf' },
      },
    ],
  },
  {
    id: 'preset-confidential-release',
    name: 'Confidential Release (Watermark + Redact + Sign)',
    description:
      'Watermark draft documents, permanently redact sensitive keywords, and affix an approved PT Asahimas digital seal.',
    createdAt: '2026-11-24',
    steps: [
      {
        toolId: 'watermark-pdf',
        options: {
          watermarkText: 'CONTROLLED RELEASE',
          layout: 'top-right',
          opacity: 0.35,
          rotation: 0,
          fontSize: 18,
          color: '#E5322D',
        },
      },
      { toolId: 'redact-pdf', options: { redactKeywords: 'CONFIDENTIAL' } },
      {
        toolId: 'sign-pdf',
        options: {
          targetPage: 'last',
          position: 'bottom-right',
          signerName: 'Ir. Hendra Wijaya',
          department: 'Production & QA Director',
          includeCorporateStamp: true,
        },
      },
    ],
  },
];

// Tools cleanly chainable in PDF workflows
const PIPELINE_ADDABLE_TOOLS: ToolId[] = [
  'merge-pdf',
  'repair-pdf',
  'ocr-pdf',
  'rotate-pdf',
  'page-numbers',
  'watermark-pdf',
  'crop-pdf',
  'pdf-forms',
  'compress-pdf',
  'unlock-pdf',
  'protect-pdf',
  'redact-pdf',
  'sign-pdf',
  'pdf-to-pdfa',
  'ai-summarizer',
  'translate-pdf',
  'pdf-to-markdown',
  'pdf-to-word',
  'pdf-to-excel',
  'pdf-to-jpg',
];

function getDefaultsForTool(toolId: ToolId): Record<string, any> {
  const def = getToolById(toolId);
  const out: Record<string, any> = {};
  if (def) {
    for (const f of def.optionsSchema) {
      out[f.key] = f.defaultValue;
    }
  }
  return out;
}

type StepStatus = 'pending' | 'running' | 'done' | 'error';

export const WorkflowBuilderPage: React.FC = () => {
  const [savedWorkflows, setSavedWorkflows] = useState<CustomWorkflow[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CustomWorkflow[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage read errors
    }
    return [];
  });

  const [workflowName, setWorkflowName] = useState(PRESET_WORKFLOWS[0].name);
  const [workflowDesc, setWorkflowDesc] = useState(PRESET_WORKFLOWS[0].description);
  const [steps, setSteps] = useState<{ toolId: ToolId; options: Record<string, any> }[]>(
    PRESET_WORKFLOWS[0].steps
  );
  const [selectedAddTool, setSelectedAddTool] = useState<ToolId>('compress-pdf');

  const [inputFiles, setInputFiles] = useState<File[]>([]);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [stepStatuses, setStepStatuses] = useState<StepStatus[]>([]);
  const [stepResults, setStepResults] = useState<(ToolExecutionResult | null)[]>([]);
  const [finalResult, setFinalResult] = useState<ToolExecutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedWorkflows));
    } catch {
      // ignore quota errors
    }
  }, [savedWorkflows]);

  const loadWorkflowTemplate = (wf: CustomWorkflow) => {
    setWorkflowName(wf.name);
    setWorkflowDesc(wf.description);
    setSteps(wf.steps.map((s) => ({ toolId: s.toolId, options: { ...s.options } })));
    setStepStatuses([]);
    setStepResults([]);
    setFinalResult(null);
    setError(null);
  };

  const handleSaveWorkflow = () => {
    if (!workflowName.trim() || steps.length === 0) {
      setError('Provide a workflow name and at least one step before saving.');
      return;
    }
    const newWf: CustomWorkflow = {
      id: `wf-${Date.now()}`,
      name: workflowName.trim(),
      description: workflowDesc.trim() || 'Custom Asahimas PDF pipeline',
      steps: steps.map((s) => ({ toolId: s.toolId, options: { ...s.options } })),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setSavedWorkflows((prev) => [newWf, ...prev]);
    setSaveNotice(`Saved "${newWf.name}" to browser storage!`);
    setTimeout(() => setSaveNotice(null), 2500);
  };

  const handleDeleteSaved = (id: string) => {
    setSavedWorkflows((prev) => prev.filter((w) => w.id !== id));
  };

  const addStep = () => {
    setSteps((prev) => [
      ...prev,
      { toolId: selectedAddTool, options: getDefaultsForTool(selectedAddTool) },
    ]);
  };

  const moveStep = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setSteps(next);
  };

  const removeStep = (idx: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateStepOption = (stepIdx: number, key: string, value: any) => {
    setSteps((prev) =>
      prev.map((step, i) =>
        i === stepIdx ? { ...step, options: { ...step.options, [key]: value } } : step
      )
    );
  };

  const handleLoadSampleForPipeline = async () => {
    setIsLoadingSample(true);
    setError(null);
    try {
      const firstTool = steps[0]?.toolId;
      const sampleType = firstTool === 'merge-pdf' ? 'multi-pdf' : 'pdf';
      const generated = await generateSampleFiles(sampleType, firstTool);
      setInputFiles(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sample files.');
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleRunPipeline = async () => {
    setError(null);
    setFinalResult(null);

    if (steps.length === 0) {
      setError('Add at least one step to the workflow pipeline.');
      return;
    }
    if (inputFiles.length === 0) {
      setError('Please upload input PDF file(s) or click "Load Sample Asahimas Files".');
      return;
    }

    setIsRunning(true);
    const statuses: StepStatus[] = steps.map(() => 'pending');
    const results: (ToolExecutionResult | null)[] = steps.map(() => null);
    setStepStatuses([...statuses]);
    setStepResults([...results]);

    let currentFiles: File[] = [...inputFiles];
    let latestResult: ToolExecutionResult | null = null;

    try {
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        statuses[i] = 'running';
        setStepStatuses([...statuses]);

        const res = await executeTool({
          toolId: step.toolId,
          files: currentFiles,
          options: step.options,
        });

        statuses[i] = 'done';
        results[i] = res;
        latestResult = res;
        setStepStatuses([...statuses]);
        setStepResults([...results]);

        // Pass output blob into the next step as a File
        currentFiles = [blobToFile(res.blob, res.fileName, res.mimeType)];
      }
      setFinalResult(latestResult);
    } catch (err) {
      const failedIdx = statuses.findIndex((s) => s === 'running');
      if (failedIdx >= 0) {
        statuses[failedIdx] = 'error';
        setStepStatuses([...statuses]);
      }
      setError(err instanceof Error ? err.message : 'Workflow step execution failed.');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F4C81]/15 text-[#0F4C81] dark:bg-blue-950/60 dark:text-blue-300">
            <Workflow className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Custom Workflow Builder
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Chain multiple PDF tools into reusable sequential pipelines executed 100% locally.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Presets & Saved Custom Workflows */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#E5322D]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Asahimas Presets
              </h2>
            </div>
            <div className="space-y-2.5">
              {PRESET_WORKFLOWS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => loadWorkflowTemplate(preset)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-all hover:border-[#0F4C81] hover:bg-blue-50/30 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-500"
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {preset.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {preset.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {preset.steps.map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-[#0F4C81] shadow-sm dark:bg-slate-800 dark:text-blue-300"
                      >
                        {idx + 1}. {getToolById(s.toolId)?.title ?? s.toolId}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Your Saved Workflows ({savedWorkflows.length})
            </h2>
            {savedWorkflows.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize steps on the right and click "Save Workflow" to store your own recipes in
                localStorage.
              </p>
            ) : (
              <div className="space-y-2">
                {savedWorkflows.map((wf) => (
                  <div
                    key={wf.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <button
                      type="button"
                      onClick={() => loadWorkflowTemplate(wf)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-bold text-slate-900 hover:text-[#E5322D] dark:text-white">
                        {wf.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {wf.steps.length} steps &bull; {wf.createdAt}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(wf.id)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-[#E5322D] dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Main Pipeline Editor & Runner */}
        <div className="space-y-6 lg:col-span-8">
          {/* Workflow Metadata & Input Uploader */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Workflow Name
                </label>
                <input
                  type="text"
                  value={workflowName}
                  onChange={(e) => setWorkflowName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Description
                </label>
                <input
                  type="text"
                  value={workflowDesc}
                  onChange={(e) => setWorkflowDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Input Files Strip */}
            <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) {
                    setInputFiles(Array.from(e.target.files));
                    setFinalResult(null);
                  }
                  e.target.value = '';
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Pipeline Input PDF{inputFiles.length > 1 ? 's' : ''} ({inputFiles.length})
                  </p>
                  <p className="text-xs text-slate-500">
                    {inputFiles.length > 0
                      ? inputFiles.map((f) => `${f.name} (${formatBytes(f.size)})`).join(', ')
                      : 'Upload 1 or more PDFs (or load sample Asahimas documents).'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Select PDFs</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSampleForPipeline}
                    disabled={isLoadingSample}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C81]/10 px-3.5 py-2 text-xs font-bold text-[#0F4C81] hover:bg-[#0F4C81]/20 dark:bg-blue-950/60 dark:text-blue-300"
                  >
                    {isLoadingSample ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FlaskConical className="h-3.5 w-3.5" />
                    )}
                    <span>Load Sample Asahimas Files</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Pipeline Steps Editor */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Pipeline Steps ({steps.length})
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedAddTool}
                  onChange={(e) => setSelectedAddTool(e.target.value as ToolId)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {PIPELINE_ADDABLE_TOOLS.map((id) => {
                    const def = TOOLS_CATALOG.find((t) => t.id === id);
                    return (
                      <option key={id} value={id}>
                        {def?.title ?? id}
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={addStep}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700 dark:bg-slate-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Step</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {steps.map((step, idx) => {
                const def = getToolById(step.toolId);
                const status = stepStatuses[idx];
                const stepRes = stepResults[idx];

                return (
                  <div
                    key={`${step.toolId}-${idx}`}
                    className={`rounded-xl border p-4 transition-colors ${
                      status === 'running'
                        ? 'border-[#0F4C81] bg-blue-50/40 dark:border-blue-500 dark:bg-blue-950/20'
                        : status === 'done'
                          ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/50 dark:bg-emerald-950/15'
                          : status === 'error'
                            ? 'border-red-300 bg-red-50/40 dark:border-red-900/50'
                            : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-slate-700 shadow-sm dark:bg-slate-800 dark:text-slate-200">
                          {idx + 1}
                        </span>
                        {def && (
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: `${def.accentColor}18`,
                              color: def.accentColor,
                            }}
                          >
                            <ToolIcon name={def.iconName} className="h-4 w-4" />
                          </span>
                        )}
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {def?.title ?? step.toolId}
                          </p>
                          {stepRes && (
                            <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                              Output: {stepRes.fileName} ({formatBytes(stepRes.outputSizeBytes)})
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {status === 'running' && (
                          <Loader2 className="h-4 w-4 animate-spin text-[#0F4C81]" />
                        )}
                        {status === 'done' && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                        {stepRes && (
                          <button
                            type="button"
                            onClick={() => downloadResultBlob(stepRes.blob, stepRes.fileName, stepRes.mimeType)}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Save Step
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={idx === 0 || isRunning}
                          onClick={() => moveStep(idx, -1)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-white disabled:opacity-30 dark:hover:bg-slate-800"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === steps.length - 1 || isRunning}
                          onClick={() => moveStep(idx, 1)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-white disabled:opacity-30 dark:hover:bg-slate-800"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isRunning}
                          onClick={() => removeStep(idx)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-[#E5322D] dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Inline Key Options for Step */}
                    {def && def.optionsSchema.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-slate-200/70 pt-3 dark:border-slate-800 sm:grid-cols-2">
                        {def.optionsSchema.slice(0, 3).map((field) => {
                          const val = step.options[field.key] ?? field.defaultValue;
                          if (field.type === 'select') {
                            return (
                              <div key={field.key}>
                                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                                  {field.label}
                                </label>
                                <select
                                  value={String(val)}
                                  onChange={(e) =>
                                    updateStepOption(idx, field.key, e.target.value)
                                  }
                                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                                >
                                  {field.options?.map((o) => (
                                    <option key={o.value} value={o.value}>
                                      {o.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            );
                          }
                          if (field.type === 'boolean') {
                            return (
                              <label
                                key={field.key}
                                className="flex items-center gap-2 pt-4 text-xs font-medium text-slate-700 dark:text-slate-300"
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(val)}
                                  onChange={(e) =>
                                    updateStepOption(idx, field.key, e.target.checked)
                                  }
                                  className="rounded accent-[#E5322D]"
                                />
                                <span>{field.label}</span>
                              </label>
                            );
                          }
                          return (
                            <div key={field.key}>
                              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                                {field.label}
                              </label>
                              <input
                                type={field.type === 'number' ? 'number' : 'text'}
                                value={String(val)}
                                onChange={(e) =>
                                  updateStepOption(
                                    idx,
                                    field.key,
                                    field.type === 'number'
                                      ? Number(e.target.value)
                                      : e.target.value
                                  )
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {saveNotice && (
              <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                {saveNotice}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <button
                type="button"
                onClick={handleSaveWorkflow}
                disabled={isRunning}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Save className="h-4 w-4" />
                <span>Save Workflow</span>
              </button>

              <button
                type="button"
                disabled={isRunning}
                onClick={handleRunPipeline}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E5322D] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-red-500/20 hover:bg-[#C8231E] disabled:opacity-60"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Running Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Run Workflow Pipeline</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Final Pipeline Output Card */}
          {finalResult && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-md dark:border-emerald-900/60 dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Pipeline Completed ({steps.length} Steps)</span>
                  </span>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {finalResult.fileName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {finalResult.summaryText} &bull; {formatBytes(finalResult.outputSizeBytes)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => downloadResultBlob(finalResult.blob, finalResult.fileName, finalResult.mimeType)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#E5322D] px-5 py-3 text-sm font-bold text-white shadow hover:bg-[#C8231E]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Final Output</span>
                </button>
              </div>

              {finalResult.previewText && (
                <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  {finalResult.previewText}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
