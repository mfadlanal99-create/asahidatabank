import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  FolderArchive,
  GitBranch,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '@/data/toolsCatalog';
import { ToolIcon } from '@/components/Navbar';
import type { ToolCategoryId } from '@/types/tools';

const BADGE_CLASSES: Record<string, string> = {
  Popular: 'bg-red-100 text-[#E5322D] dark:bg-red-950/60 dark:text-red-300',
  'New!': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  AI: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  Asahimas: 'bg-[#0F4C81]/15 text-[#0F4C81] dark:bg-blue-950/70 dark:text-blue-300',
};

export const HomePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as ToolCategoryId | null) || 'all';
  const [selectedCategory, setSelectedCategory] = useState<ToolCategoryId>(initialCat);
  const [query, setQuery] = useState('');

  const handleCategoryChange = (catId: ToolCategoryId) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: catId });
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: TOOLS_CATALOG.length };
    for (const t of TOOLS_CATALOG) {
      counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }, []);

  const visibleTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      const catMatch = selectedCategory === 'all' || tool.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q) ||
        tool.id.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  const activeCategoryMeta = TOOL_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="min-h-screen">
      {/* iLovePDF-inspired Hero Section */}
      <section className="asahimas-grid-bg relative overflow-hidden border-b border-slate-200/80 bg-white/80 dark:border-slate-800 dark:bg-[#0B111E]/75">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#E5322D]/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-[#0F4C81]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 text-center sm:px-6 lg:px-8 lg:pt-16">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>PT Asahimas Flat Glass Tbk — 100% Client-Side Industrial Document Suite</span>
          </div>

          <h1 className="mx-auto max-w-4xl text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Every tool you need to work with PDFs &amp; documents in one place
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            Merge, split, compress, convert Office files, sign with corporate seals, redact,
            summarize, translate, and print Asahimas QR labels — all locally inside your browser.
          </p>

          {/* Search Input */}
          <div className="mx-auto mt-7 max-w-2xl">
            <div className="relative flex items-center rounded-2xl border border-slate-300 bg-white p-1.5 shadow-lg shadow-slate-200/50 transition-all focus-within:border-[#E5322D] focus-within:ring-4 focus-within:ring-[#E5322D]/10 dark:border-slate-700 dark:bg-[#111827] dark:shadow-none">
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 36 tools (e.g. merge, compress, word, ocr, sign, qr label)..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="mr-1.5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mx-auto mt-7 flex max-w-5xl flex-wrap items-center justify-center gap-2">
            {TOOL_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    active
                      ? 'bg-slate-900 text-white shadow-md dark:bg-[#E5322D]'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {categoryCounts[cat.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Tool Cards Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {activeCategoryMeta && selectedCategory !== 'all' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeCategoryMeta.label}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {activeCategoryMeta.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className="text-xs font-semibold text-[#E5322D] hover:underline"
            >
              Show all 36 tools
            </button>
          </div>
        )}

        {visibleTools.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-[#111827]">
            <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
              No tools match "{query}"
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search or switching back to All Tools.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleCategoryChange('all');
              }}
              className="mt-4 rounded-xl bg-[#E5322D] px-4 py-2 text-xs font-bold text-white hover:bg-[#C8231E]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleTools.map((tool, index) => (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.015, 0.25) }}
                whileHover={{ y: -4 }}
              >
                <Link
                  to={`/tool/${tool.id}`}
                  className="group relative flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-tool-card transition-all hover:border-slate-300 hover:shadow-tool-card-hover dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
                >
                  <div className="mb-4 flex items-start justify-between gap-2">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110"
                      style={{
                        backgroundColor: `${tool.accentColor}16`,
                        color: tool.accentColor,
                      }}
                    >
                      <ToolIcon name={tool.iconName} className="h-6 w-6" />
                    </div>

                    {tool.badge && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          BADGE_CLASSES[tool.badge] ??
                          'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {tool.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-[#E5322D] dark:text-white">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {tool.shortDesc}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-400 dark:border-slate-800">
                    <span className="uppercase tracking-wider">
                      {tool.acceptedExtensions.slice(0, 3).join(' ')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#0F4C81] opacity-0 transition-opacity group-hover:opacity-100 dark:text-blue-400">
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Custom Workflow CTA Banner */}
        <div className="mt-12 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F4C81] via-[#133C6B] to-[#1E293B] p-6 text-white shadow-xl sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Automated Multi-Step Pipelines</span>
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Create a Custom Asahimas Document Workflow
              </h2>
              <p className="mt-2 text-sm text-blue-100/90">
                Chain Merge, Page Numbers, Watermark, Redact, Compress, PDF/A, and Digital Signature
                into reusable one-click pipelines — or launch our 3 pre-built Asahimas presets.
              </p>
            </div>
            <Link
              to="/workflows"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#E5322D] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#C8231E]"
            >
              <Workflow className="h-5 w-5" />
              <span>Open Workflow Builder</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Work Your Way Feature Cards */}
        <div className="mt-14">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Work your way — trusted for plant &amp; office workflows
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Built with zero-upload browser engines for complete operational confidentiality.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                color: '#16A34A',
                title: '100% Local Privacy',
                desc: 'Every PDF parse, OCR pass, signature, and Office conversion runs locally in browser memory. Zero files ever leave your PC.',
              },
              {
                icon: FolderArchive,
                color: '#E5322D',
                title: 'Batch & ZIP Export',
                desc: 'Split ranges, extract pages, compress inspection photos, or export pages to JPG with clean automatic ZIP bundling.',
              },
              {
                icon: GitBranch,
                color: '#0F4C81',
                title: 'Chainable Workflows',
                desc: 'Pass the output of any tool directly into the next step — or save custom multi-tool automation recipes.',
              },
              {
                icon: QrCode,
                color: '#F97316',
                title: 'Asahimas Factory Labels & Reports',
                desc: 'Generate printable QR crate/asset label sheets, QC AcroForms, corporate approval seals, and 1-click sample test files.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div
                    className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${feat.color}16`, color: feat.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
