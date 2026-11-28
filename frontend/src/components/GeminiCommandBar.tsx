import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Loader2, Search, Sparkles, X } from "lucide-react";
import { api } from "../api";
import type { AIQueryResponse } from "../types";
import { chipClass, formatLabel, type Tab } from "../utils";

interface GeminiCommandBarProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: Tab) => void;
  onError: (msg: string) => void;
}

const QUICK_PROMPTS = [
  "Overdue PM schedules",
  "Low-stock spare parts",
  "Open critical work orders",
  "Down assets & MTTR",
  "Active OEM vendors",
];

const TYPE_TO_TAB: Record<string, Tab> = {
  schedule: "schedules",
  work_order: "work_orders",
  spare_part: "parts",
  breakdown: "breakdowns",
  asset: "assets",
  vendor: "vendors",
};

export function GeminiCommandBar({
  open,
  onClose,
  onNavigate,
  onError,
}: GeminiCommandBarProps) {
  const [aiQuery, setAiQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIQueryResponse | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const runAI = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    setLoading(true);
    try {
      const res = await api.queryAI(trimmed);
      setAiResult(res);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Query failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runAI(aiQuery);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="gm-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="gm-dialog"
            style={{ maxWidth: 680 }}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 15 }}>
                <Sparkles size={16} color="#E84D28" />
                <span>Asahimas AI Command</span>
              </div>
              <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={onClose}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="th-search-bar">
              {loading ? <Loader2 size={16} className="spin" /> : <Search size={16} color="var(--text-muted)" />}
              <input
                ref={inputRef}
                className="th-search-input"
                placeholder="Ask AI about overdue PMs, low-stock parts, work orders, vendors..."
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
              />
              <button type="submit" className="gm-btn gm-btn-aurora gm-btn-sm" disabled={loading}>
                {loading ? "Querying..." : "Run Query"}
              </button>
            </form>

            <div className="gm-chips" style={{ marginTop: 12 }}>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="gm-chip"
                  onClick={() => {
                    setAiQuery(prompt);
                    runAI(prompt);
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {aiResult && (
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--border-hairline)" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 600, color: "#E84D28", marginBottom: 6 }}>
                  {aiResult.intent.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.55 }}>{aiResult.answer}</div>

                {aiResult.records.length > 0 && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10, marginTop: 14 }}>
                    {aiResult.records.map((rec, idx) => {
                      const targetTab = TYPE_TO_TAB[rec.type] ?? "dashboard";
                      return (
                        <div
                          key={`${rec.type}-${rec.id}-${idx}`}
                          style={{
                            padding: 12,
                            borderRadius: 12,
                            background: "var(--bg-tonal)",
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                          }}
                          onClick={() => {
                            onNavigate(targetTab);
                            onClose();
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span className="gm-tag">{rec.code}</span>
                            <span className={chipClass(rec.status)}>{formatLabel(rec.status)}</span>
                          </div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{rec.title}</div>
                          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{rec.details}</div>
                          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, color: "#E84D28", marginTop: "auto" }}>
                            <span>Open {formatLabel(targetTab)}</span>
                            <ArrowRight size={11} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
