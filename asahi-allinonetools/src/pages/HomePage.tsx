import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Combine,
  FileCheck2,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  LayoutGrid,
  Lock,
  Minimize2,
  Moon,
  PenTool,
  Plus,
  Scissors,
  Search,
  Sun,
  Trash2,
  UploadCloud,
  Workflow,
  X,
} from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '@/data/toolsCatalog';
import { ToolIcon } from '@/components/Navbar';
import { useFileLibrary } from '@/context/FileLibraryContext';
import type { ToolCategoryId, ToolDefinition } from '@/types/tools';

interface HomePageProps {
  isDark?: boolean;
  onToggleTheme?: () => void;
}

const QUICK_ACTIONS: Array<{
  toolId: string;
  title: string;
  desc: string;
  bg: string;
  fg: string;
  icon: React.ReactNode;
}> = [
  {
    toolId: 'word-to-pdf',
    title: 'Convert Office to PDF',
    desc: 'Word, Excel, PowerPoint & HTML with exact layout',
    bg: 'bg-[#E8F0FE] dark:bg-blue-950/60',
    fg: 'text-[#0B57D0] dark:text-blue-300',
    icon: <FileCheck2 className="h-4.5 w-4.5" />,
  },
  {
    toolId: 'compress-pdf',
    title: 'Compress PDF',
    desc: 'Reduce file size cleanly without blurring photos',
    bg: 'bg-[#E6F4EA] dark:bg-emerald-950/60',
    fg: 'text-[#137333] dark:text-emerald-300',
    icon: <Minimize2 className="h-4.5 w-4.5" />,
  },
  {
    toolId: 'merge-pdf',
    title: 'Merge Documents',
    desc: 'Combine multiple PDFs cleanly in exact page order',
    bg: 'bg-[#F3E8FD] dark:bg-purple-950/60',
    fg: 'text-[#7B1FA2] dark:text-purple-300',
    icon: <Combine className="h-4.5 w-4.5" />,
  },
  {
    toolId: 'split-pdf',
    title: 'Split & Extract',
    desc: 'Separate chapters or extract specific page ranges',
    bg: 'bg-[#FEF7E0] dark:bg-amber-950/60',
    fg: 'text-[#B06000] dark:text-amber-300',
    icon: <Scissors className="h-4.5 w-4.5" />,
  },
  {
    toolId: 'edit-pdf',
    title: 'Edit or Redact PDF',
    desc: 'Edit text inline, annotate, or permanently redact',
    bg: 'bg-[#FCE8E6] dark:bg-rose-950/60',
    fg: 'text-[#C5221F] dark:text-rose-300',
    icon: <PenTool className="h-4.5 w-4.5" />,
  },
  {
    toolId: 'protect-pdf',
    title: 'Protect & Sign PDF',
    desc: 'Lock with encryption or add digital signatures',
    bg: 'bg-[#E4F7FB] dark:bg-cyan-950/60',
    fg: 'text-[#007B83] dark:text-cyan-300',
    icon: <Lock className="h-4.5 w-4.5" />,
  },
];

const RECOMMENDED_IDS = new Set([
  'merge-pdf',
  'split-pdf',
  'compress-pdf',
  'word-to-pdf',
  'pdf-to-word',
  'pdf-to-excel',
  'sign-pdf',
  'ocr-pdf',
]);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const HomePage: React.FC<HomePageProps> = ({ isDark = false, onToggleTheme }) => {
  const navigate = useNavigate();
  const { libraryFiles, addFiles, removeFile, clearFiles } = useFileLibrary();

  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);
  const [mobileTab, setMobileTab] = useState<'workspace' | 'library' | 'tools'>('workspace');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    recommended: true,
    organize: true,
    'convert-to-pdf': true,
    'convert-from-pdf': false,
    optimize: true,
    edit: false,
    security: false,
    intelligence: false,
    factory: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openTool = (toolId: string) => {
    const toolDef = TOOLS_CATALOG.find((t) => t.id === toolId);
    if (!toolDef) {
      navigate(`/tool/${toolId}`);
      return;
    }
    const matchingFiles = libraryFiles.filter((file) => {
      const ext = '.' + (file.name.split('.').pop()?.toLowerCase() || '');
      return toolDef.acceptedExtensions.includes(ext);
    });
    navigate(`/tool/${toolId}`, {
      state: matchingFiles.length > 0 ? { incomingFiles: matchingFiles } : undefined,
    });
  };

  const recommendedTools = useMemo(
    () => TOOLS_CATALOG.filter((t) => RECOMMENDED_IDS.has(t.id)),
    []
  );

  const groupedCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (t: ToolDefinition) =>
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.shortDesc.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);

    const groups: Array<{ id: string; label: string; accentColor: string; tools: ToolDefinition[] }> = [
      {
        id: 'recommended',
        label: 'Recommended',
        accentColor: '#0B57D0',
        tools: recommendedTools.filter(matches),
      },
      ...TOOL_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => ({
        id: cat.id as ToolCategoryId,
        label: cat.label,
        accentColor: cat.accentColor,
        tools: TOOLS_CATALOG.filter((t) => t.category === cat.id && matches(t)),
      })),
    ];

    return groups.filter((g) => g.tools.length > 0);
  }, [query, recommendedTools]);

  const searchSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_CATALOG.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
    ).slice(0, 7);
  }, [query]);

  const toggleCat = (id: string) => {
    setExpandedCats((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      className="flex flex-1 flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.pptx,.html,.htm,.txt"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Mobile Tab Switcher */}
      <div className="flex items-center justify-around border-b border-slate-200 bg-white px-2 py-2 lg:hidden dark:border-slate-800 dark:bg-[#0F172A]">
        {(
          [
            { id: 'workspace', label: 'Workspace' },
            { id: 'library', label: `Library (${libraryFiles.length})` },
            { id: 'tools', label: `PDF Tools (${TOOLS_CATALOG.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              mobileTab === tab.id
                ? 'bg-[#0B57D0] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main 3-Column Workstation */}
      <div className="mx-auto flex w-full max-w-[1680px] flex-1 gap-3 p-3">
        {/* LEFT COLUMN: Quick Nav Rail + PDF Library */}
        <aside
          className={`${
            mobileTab === 'library' ? 'flex w-full' : 'hidden lg:flex lg:w-[290px]'
          } shrink-0 gap-2.5`}
        >
          {/* Vertical Icon Rail */}
          <div className="flex w-12 shrink-0 flex-col items-center justify-between rounded-2xl border border-slate-200/80 bg-[#F1F4F9] py-3 dark:border-slate-800 dark:bg-[#111927]">
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileTab('workspace')}
                title="Workstation Home"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B57D0] text-white shadow-xs"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Open Files"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-white hover:text-[#0B57D0] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <FolderOpen className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/workflows')}
                title="Automation Workflows"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-white hover:text-[#0B57D0] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Workflow className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openTool('sign-pdf')}
                title="Sign Document"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-white hover:text-[#0B57D0] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <PenTool className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openTool('pdf-to-excel')}
                title="PDF to Excel"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-white hover:text-[#0B57D0] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <FileSpreadsheet className="h-4 w-4" />
              </button>
            </div>

            {onToggleTheme ? (
              <button
                type="button"
                onClick={onToggleTheme}
                title="Toggle Light / Dark Theme"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-white hover:text-[#0B57D0] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
            ) : null}
          </div>

          {/* PDF Library Panel */}
          <div className="flex flex-1 flex-col rounded-2xl border border-slate-200/80 bg-[#F1F4F9] p-3.5 dark:border-slate-800 dark:bg-[#111927]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  PDF Library
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {libraryFiles.length === 0
                    ? 'Ready for local files'
                    : `${libraryFiles.length} file(s) staged`}
                </p>
              </div>
              {libraryFiles.length > 0 ? (
                <button
                  type="button"
                  onClick={clearFiles}
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-white hover:text-rose-500 dark:hover:bg-slate-800"
                  title="Clear library"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300/80 bg-white px-3 py-2 text-xs font-bold text-[#0B57D0] shadow-2xs transition hover:border-[#0B57D0]/50 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/80 dark:text-blue-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Files to Library
            </button>

            <div className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
              {libraryFiles.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300/90 bg-white/60 p-4 text-center dark:border-slate-700 dark:bg-slate-900/40">
                  <FilePlus2 className="mb-2 h-6 w-6 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    No files yet
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Open files here to pass them directly into any PDF tool.
                  </p>
                </div>
              ) : (
                libraryFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800/80"
                  >
                    <button
                      type="button"
                      onClick={() => openTool('merge-pdf')}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#0B57D0] dark:text-blue-400" />
                        <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {file.name}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {formatFileSize(file.size)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="rounded p-1 text-slate-400 hover:text-rose-500"
                      title="Remove"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* CENTER COLUMN: Search + Brand Hero + 6 Quick Actions */}
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`${
            mobileTab === 'workspace' ? 'flex' : 'hidden lg:flex'
          } relative flex-1 flex-col items-center justify-between rounded-3xl border px-4 py-6 transition-colors sm:px-8 ${
            dragging
              ? 'border-[#0B57D0] bg-blue-50/40 dark:border-blue-400 dark:bg-blue-950/20'
              : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0F172A]'
          }`}
          style={{
            backgroundImage: isDark
              ? 'radial-gradient(ellipse 68% 46% at 50% 8%, rgba(37, 99, 235, 0.12) 0%, transparent 72%)'
              : 'radial-gradient(ellipse 68% 46% at 50% 8%, rgba(37, 99, 235, 0.06) 0%, transparent 72%)',
          }}
        >
          {/* Top Center Pill Search */}
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Asahi Tools (Ctrl+K)"
              className="w-full rounded-full border border-slate-200 bg-[#F8FAFC] py-2 pl-10 pr-9 text-xs font-medium text-slate-800 outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}

            {searchSuggestions.length > 0 ? (
              <div className="absolute left-0 right-0 top-full z-20 mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                {searchSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openTool(item.id)}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ToolIcon
                      name={item.iconName}
                      className="h-4 w-4 shrink-0"
                      style={{ color: item.accentColor }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {item.shortDesc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Center Hero Stack */}
          <div className="my-6 flex w-full max-w-[760px] flex-col items-center text-center">
            <div
              className="mb-3 flex h-[66px] w-[66px] items-center justify-center rounded-[18px] bg-gradient-to-br from-[#0B57D0] to-[#2563EB]"
              style={{ boxShadow: '0 10px 24px rgba(11, 87, 208, 0.24)' }}
            >
              <svg width="42" height="42" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path
                  d="M20 15H37L46 24V46C46 47.6569 44.6569 49 43 49H20C18.3431 49 17 47.6569 17 46V18C17 16.3431 18.3431 15 20 15Z"
                  fill="#FFFFFF"
                  fillOpacity="0.96"
                />
                <path d="M37 15V24H46L37 15Z" fill="#93C5FD" />
                <path
                  d="M31.5 27L24.5 43H28.1L29.6 39.4H35.2L36.7 43H40.3L33.3 27H31.5ZM30.6 36.4L32.4 31.8L34.2 36.4H30.6Z"
                  fill="#0B57D0"
                />
              </svg>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
              <span className="text-[#0B57D0] dark:text-blue-400">ASAHI</span> All In One Tools
            </h1>

            <span className="mt-2 inline-flex items-center rounded-full border border-[#0B57D0]/15 bg-[#0B57D0]/8 px-3 py-1 text-[10.5px] font-bold tracking-[0.06em] text-[#0B57D0] dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-blue-300">
              PT ASAHIMAS FLAT GLASS TBK • PDF WORKSTATION
            </span>

            <p className="mt-2.5 max-w-lg text-[13px] font-medium text-slate-500 dark:text-slate-400">
              Fast, private, browser-native PDF &amp; document workstation. Drop PDF, Office, or
              image files anywhere to start processing offline.
            </p>

            {/* Primary Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B57D0] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0948B3]"
              >
                <UploadCloud className="h-4 w-4" />
                + Add Files
              </button>
              <button
                type="button"
                onClick={() => navigate('/workflows')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Workflow className="h-4 w-4 text-[#0B57D0] dark:text-blue-400" />
                Workflow Builder
              </button>
            </div>

            {/* Quick Actions Section */}
            <div className="mt-6 w-full text-left">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500 dark:text-slate-400">
                  Quick Actions
                </span>
                <span className="text-[11px] text-slate-400">
                  36 browser-native tools · Zero server upload
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {QUICK_ACTIONS.map((qa) => (
                  <button
                    key={qa.toolId}
                    type="button"
                    onClick={() => openTool(qa.toolId)}
                    className="group flex items-start gap-3 rounded-[14px] border border-slate-200/90 bg-white p-3.5 text-left transition hover:-translate-y-0.5 hover:border-[#0B57D0]/35 hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${qa.bg} ${qa.fg}`}
                    >
                      {qa.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-slate-900 group-hover:text-[#0B57D0] dark:text-white dark:group-hover:text-blue-400">
                        {qa.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400">
                        {qa.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Copyright Pill */}
          <div className="rounded-full border border-slate-200/80 bg-white/90 px-4 py-1 text-[11px] font-semibold text-slate-500 shadow-2xs dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400">
            &copy; Created by M. Fadlan Alamsyah - 2026
          </div>
        </section>

        {/* RIGHT COLUMN: Full 36-Tool Categorized Sidebar */}
        <aside
          className={`${
            mobileTab === 'tools' ? 'flex w-full' : 'hidden lg:flex lg:w-[300px]'
          } shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-[#F1F4F9] p-3.5 dark:border-slate-800 dark:bg-[#111927]`}
        >
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                PDF Tools
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                All {TOOLS_CATALOG.length} tools active offline
              </p>
            </div>
            <span className="rounded-full bg-[#0B57D0]/10 px-2 py-0.5 text-[10px] font-bold text-[#0B57D0] dark:bg-blue-500/15 dark:text-blue-300">
              Client-Side
            </span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto pr-0.5" style={{ maxHeight: 'calc(100vh - 145px)' }}>
            {groupedCategories.map((group) => {
              const isOpen = query.trim().length > 0 || Boolean(expandedCats[group.id]);
              return (
                <div
                  key={group.id}
                  className="overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <button
                    type="button"
                    onClick={() => toggleCat(group.id)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-slate-800 transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: group.accentColor }}
                      />
                      {group.label}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-slate-400">
                      {group.tools.length}
                      {isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>

                  {isOpen ? (
                    <div className="space-y-0.5 border-t border-slate-100 p-1.5 dark:border-slate-800">
                      {group.tools.map((tool) => (
                        <button
                          key={`${group.id}-${tool.id}`}
                          type="button"
                          onClick={() => openTool(tool.id)}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-[#E8F0FE]/60 dark:hover:bg-slate-800"
                        >
                          <ToolIcon
                            name={tool.iconName}
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: tool.accentColor }}
                          />
                          <span className="truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {tool.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
