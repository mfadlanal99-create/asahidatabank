import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ClipboardCheck,
  Code2,
  Combine,
  Crop,
  EyeOff,
  FileCode2,
  FileOutput,
  FileSignature,
  FileSpreadsheet,
  FileText,
  FileType,
  GitCompare,
  Hash,
  Image,
  ImageDown,
  ImagePlus,
  Languages,
  LayoutGrid,
  Lock,
  Menu,
  Minimize2,
  MonitorPlay,
  Moon,
  PenTool,
  Presentation,
  QrCode,
  RefreshCw,
  RotateCw,
  ScanLine,
  ScanText,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Stamp,
  Sun,
  Table,
  Trash2,
  Unlock,
  Workflow,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '@/data/toolsCatalog';

const ICON_MAP: Record<string, LucideIcon> = {
  Combine,
  Scissors,
  Trash2,
  FileOutput,
  LayoutGrid,
  ScanLine,
  Minimize2,
  Wrench,
  ScanText,
  ImagePlus,
  FileText,
  Presentation,
  FileSpreadsheet,
  Code2,
  Image,
  FileType,
  MonitorPlay,
  Table,
  ShieldCheck,
  RotateCw,
  Hash,
  Stamp,
  Crop,
  PenTool,
  ClipboardCheck,
  Unlock,
  Lock,
  FileSignature,
  EyeOff,
  GitCompare,
  Sparkles,
  Languages,
  FileCode2,
  ImageDown,
  RefreshCw,
  QrCode,
};

export function ToolIcon({
  name,
  className = 'w-5 h-5',
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = ICON_MAP[name] ?? FileText;
  return <Icon className={className} style={style} />;
}

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ isDark, onToggleTheme }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [openMenu, setOpenMenu] = useState<'convert' | 'all' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeResultIdx, setActiveResultIdx] = useState(0);

  const navRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const convertToTools = useMemo(
    () => TOOLS_CATALOG.filter((t) => t.category === 'convert-to-pdf'),
    []
  );
  const convertFromTools = useMemo(
    () => TOOLS_CATALOG.filter((t) => t.category === 'convert-from-pdf'),
    []
  );
  const groupedCategories = useMemo(
    () =>
      TOOL_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => ({
        ...cat,
        tools: TOOLS_CATALOG.filter((t) => t.category === cat.id),
      })),
    []
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TOOLS_CATALOG.slice(0, 12);
    return TOOLS_CATALOG.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setActiveResultIdx(0);
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (filteredTools.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveResultIdx((prev) => (prev + 1) % filteredTools.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveResultIdx((prev) => (prev - 1 + filteredTools.length) % filteredTools.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = filteredTools[activeResultIdx] ?? filteredTools[0];
      if (picked) {
        setSearchOpen(false);
        navigate(`/tool/${picked.id}`);
      }
    }
  };

  return (
    <>
      <header
        ref={navRef}
        className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0B111E]/95"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E5322D] via-[#B8283A] to-[#0F4C81] text-white shadow-md transition-transform group-hover:scale-105">
              <span className="text-sm font-extrabold tracking-tight">AF</span>
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F97316] dark:border-[#0B111E]" />
            </div>
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  ASAHIMAS
                </span>
                <span className="hidden rounded bg-[#E5322D]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E5322D] sm:inline-block">
                  Suite
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                All-in-One Tools
              </span>
            </div>
          </Link>

          {/* Desktop Primary Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              to="/tool/merge-pdf"
              className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                location.pathname === '/tool/merge-pdf'
                  ? 'bg-red-50 text-[#E5322D] dark:bg-red-950/40'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-[#E5322D] dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              Merge PDF
            </Link>
            <Link
              to="/tool/split-pdf"
              className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                location.pathname === '/tool/split-pdf'
                  ? 'bg-red-50 text-[#E5322D] dark:bg-red-950/40'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-[#E5322D] dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              Split PDF
            </Link>
            <Link
              to="/tool/compress-pdf"
              className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                location.pathname === '/tool/compress-pdf'
                  ? 'bg-red-50 text-[#E5322D] dark:bg-red-950/40'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-[#E5322D] dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              Compress PDF
            </Link>

            {/* Convert PDF Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'convert' ? null : 'convert'))}
                className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                  openMenu === 'convert'
                    ? 'bg-slate-100 text-[#E5322D] dark:bg-slate-800'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#E5322D] dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span>Convert PDF</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'convert' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'convert' && (
                <div className="absolute left-0 top-full mt-2 w-[480px] rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-[#111827]">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Convert to PDF
                      </p>
                      <div className="space-y-1">
                        {convertToTools.map((tool) => (
                          <Link
                            key={tool.id}
                            to={`/tool/${tool.id}`}
                            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <span
                              className="flex h-7 w-7 items-center justify-center rounded-lg"
                              style={{ backgroundColor: `${tool.accentColor}18`, color: tool.accentColor }}
                            >
                              <ToolIcon name={tool.iconName} className="h-4 w-4" />
                            </span>
                            <span>{tool.title}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Convert from PDF
                      </p>
                      <div className="space-y-1">
                        {convertFromTools.map((tool) => (
                          <Link
                            key={tool.id}
                            to={`/tool/${tool.id}`}
                            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <span
                              className="flex h-7 w-7 items-center justify-center rounded-lg"
                              style={{ backgroundColor: `${tool.accentColor}18`, color: tool.accentColor }}
                            >
                              <ToolIcon name={tool.iconName} className="h-4 w-4" />
                            </span>
                            <span>{tool.title}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* All PDF Tools Mega Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'all' ? null : 'all'))}
                className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                  openMenu === 'all'
                    ? 'bg-slate-100 text-[#E5322D] dark:bg-slate-800'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#E5322D] dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span>All PDF Tools</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'all' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'all' && (
                <div className="fixed left-1/2 top-16 mt-1 w-[min(94vw,1120px)] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#111827]">
                  <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                    {groupedCategories.map((group) => (
                      <div key={group.id}>
                        <div className="mb-2 flex items-center gap-1.5 border-b border-slate-100 pb-1.5 dark:border-slate-800">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: group.accentColor }}
                          />
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {group.label}
                          </span>
                        </div>
                        <ul className="space-y-0.5">
                          {group.tools.map((tool) => (
                            <li key={tool.id}>
                              <Link
                                to={`/tool/${tool.id}`}
                                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#E5322D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                              >
                                <ToolIcon
                                  name={tool.iconName}
                                  className="h-3.5 w-3.5 shrink-0"
                                  style={{ color: tool.accentColor }}
                                />
                                <span className="truncate">{tool.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/workflows"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                location.pathname === '/workflows'
                  ? 'bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-blue-950/50 dark:text-blue-300'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F4C81] dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Workflow className="h-3.5 w-3.5" />
              <span>Workflows</span>
            </Link>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search tools"
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search 36 tools...</span>
              <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 dark:border-slate-600 dark:bg-slate-900 md:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to Crisp Light Mode' : 'Switch to Asahimas Obsidian Dark Mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="max-h-[75vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-[#0B111E] lg:hidden">
            <div className="mb-3 flex flex-wrap gap-2">
              <Link
                to="/tool/merge-pdf"
                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-[#E5322D] dark:bg-red-950/40"
              >
                Merge PDF
              </Link>
              <Link
                to="/tool/split-pdf"
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Split PDF
              </Link>
              <Link
                to="/tool/compress-pdf"
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Compress PDF
              </Link>
              <Link
                to="/workflows"
                className="rounded-lg bg-[#0F4C81] px-3 py-1.5 text-xs font-bold text-white"
              >
                Workflows
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {groupedCategories.map((group) => (
                <div key={group.id}>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {group.label}
                  </p>
                  <div className="space-y-1">
                    {group.tools.map((tool) => (
                      <Link
                        key={tool.id}
                        to={`/tool/${tool.id}`}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <ToolIcon
                          name={tool.iconName}
                          className="h-3.5 w-3.5"
                          style={{ color: tool.accentColor }}
                        />
                        <span>{tool.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Quick Command Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#111827]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveResultIdx(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search any of the 36 tools (e.g. merge, word, sign, qr, redact)..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filteredTools.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching tools found for "{searchQuery}".
                </div>
              ) : (
                filteredTools.map((tool, idx) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate(`/tool/${tool.id}`);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      idx === activeResultIdx
                        ? 'bg-red-50 dark:bg-slate-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${tool.accentColor}18`, color: tool.accentColor }}
                    >
                      <ToolIcon name={tool.iconName} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {tool.title}
                        </span>
                        {tool.badge && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {tool.shortDesc}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
