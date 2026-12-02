import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, Workflow } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 transition-colors dark:border-slate-800 dark:bg-[#0B111E] dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Privacy Summary */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E5322D] via-[#B8283A] to-[#0F4C81] text-white shadow-sm">
                <span className="text-sm font-extrabold">AF</span>
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                  ASAHIMAS ALL IN ONE TOOLS
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  PT Asahimas Flat Glass Tbk
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Enterprise-grade browser PDF, office document, OCR, e-signature, and factory asset
              label suite engineered for fast, zero-upload local productivity.
            </p>

            <div className="mt-5 inline-flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>100% Client-Side Secure Processing — Files Never Leave Your Browser</span>
            </div>
          </div>

          {/* Popular Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E5322D]">
              Popular Tools
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/tool/merge-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Merge PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/split-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Split PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/compress-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/edit-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Edit PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/sign-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Sign PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/rotate-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Rotate PDF
                </Link>
              </li>
            </ul>
          </div>

          {/* Convert & Office */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F4C81] dark:text-blue-400">
              Convert & Office
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/tool/pdf-to-word" className="hover:text-[#E5322D] dark:hover:text-white">
                  PDF to Word
                </Link>
              </li>
              <li>
                <Link to="/tool/word-to-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Word to PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/pdf-to-excel" className="hover:text-[#E5322D] dark:hover:text-white">
                  PDF to Excel
                </Link>
              </li>
              <li>
                <Link to="/tool/excel-to-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Excel to PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/pdf-to-powerpoint" className="hover:text-[#E5322D] dark:hover:text-white">
                  PDF to PowerPoint
                </Link>
              </li>
              <li>
                <Link to="/tool/pdf-to-jpg" className="hover:text-[#E5322D] dark:hover:text-white">
                  PDF to JPG
                </Link>
              </li>
            </ul>
          </div>

          {/* Intelligence, Factory & Workflows */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              AI & Factory
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/tool/ai-summarizer" className="hover:text-[#E5322D] dark:hover:text-white">
                  AI Summarizer
                </Link>
              </li>
              <li>
                <Link to="/tool/translate-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Translate PDF (EN/ID/JA)
                </Link>
              </li>
              <li>
                <Link to="/tool/pdf-to-markdown" className="hover:text-[#E5322D] dark:hover:text-white">
                  PDF to Markdown
                </Link>
              </li>
              <li>
                <Link to="/tool/ocr-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  OCR PDF
                </Link>
              </li>
              <li>
                <Link to="/tool/qr-label-pdf" className="hover:text-[#E5322D] dark:hover:text-white">
                  Asahimas QR Label PDF
                </Link>
              </li>
              <li>
                <Link
                  to="/workflows"
                  className="inline-flex items-center gap-1 font-semibold text-[#0F4C81] hover:text-[#E5322D] dark:text-blue-400 dark:hover:text-white"
                >
                  <Workflow className="h-3.5 w-3.5" />
                  <span>Custom Workflows</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Trust Strip */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs dark:border-slate-800 sm:flex-row">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              &copy; Created by M. Fadlan Alamsyah - 2026
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              PT Asahimas Flat Glass Tbk — Asahimas All in One Tools
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Lock className="h-3 w-3 text-[#0F4C81] dark:text-blue-400" />
              Zero Server Upload
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              ISO PDF/A Archival Ready
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              36 Offline Tools
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
