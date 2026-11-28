import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileCode2,
  FileText,
  GitBranch,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { api } from "../api";
import type {
  Asset,
  BreakdownLog,
  DocumentItem,
  MaintenanceSchedule,
} from "../types";
import { chipClass, formatLabel } from "../utils";

interface BaseProps {
  assets: Asset[];
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

function useAssetLabel(assets: Asset[]) {
  return (id: number | null) => {
    if (!id) return "Plant-Wide";
    const found = assets.find((a) => a.id === id);
    return found ? `${found.tag_code} — ${found.name}` : `Asset #${id}`;
  };
}

function docCategoryStyle(category: string) {
  const c = category.toLowerCase();
  if (c === "sop") return { icon: ClipboardCheck, bg: "rgba(16, 185, 129, 0.14)", color: "#10B981" };
  if (c === "manual") return { icon: BookOpen, bg: "rgba(99, 102, 241, 0.14)", color: "#6366F1" };
  if (c === "p&id") return { icon: GitBranch, bg: "rgba(14, 165, 233, 0.14)", color: "#0EA5E9" };
  if (c === "drawing") return { icon: FileCode2, bg: "rgba(245, 158, 11, 0.14)", color: "#F59E0B" };
  if (c === "certificate") return { icon: Award, bg: "rgba(232, 77, 40, 0.14)", color: "#E84D28" };
  return { icon: FileText, bg: "var(--bg-tonal)", color: "var(--text-primary)" };
}

export function DocumentsView({
  documents,
  assets,
  onRefresh,
  onToast,
}: BaseProps & { documents: DocumentItem[] }) {
  const [docFilter, setDocFilter] = useState("All");
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const assetLabel = useAssetLabel(assets);
  const filtered =
    docFilter === "All" ? documents : documents.filter((d) => d.category === docFilter);

  useEffect(() => {
    setPreviewText(null);
    if (!previewDoc) return;
    const isText =
      previewDoc.mime_type.startsWith("text/") ||
      /\.(txt|md|csv|json|log)$/i.test(previewDoc.file_name);
    if (isText) {
      fetch(`/api/documents/${previewDoc.id}/download?inline=1`)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error("Preview unavailable"))))
        .then((txt) => setPreviewText(txt))
        .catch(() => setPreviewText("Unable to load text preview. Use Download below."));
    }
  }, [previewDoc]);

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {["All", "SOP", "Manual", "P&ID", "Drawing", "Inspection", "Certificate"].map((cat) => (
            <button
              key={cat}
              className={`gm-chip ${docFilter === cat ? "active" : ""}`}
              onClick={() => setDocFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="ks-cards-3col">
        {filtered.map((d) => {
          const style = docCategoryStyle(d.category);
          const Icon = style.icon;
          return (
            <div key={d.id} className="ks-item-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    className="ks-avatar-circle"
                    style={{ borderRadius: 10, background: style.bg, color: style.color }}
                  >
                    <Icon size={16} />
                  </div>
                  <span className="gm-tag">{d.doc_number}</span>
                </div>
                <span className="status-chip chip-info">{d.category} v{d.version}</span>
              </div>

              <div>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{d.title}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3 }}>
                  {assetLabel(d.asset_id)}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, paddingTop: 8, borderTop: "1px solid var(--border-subtle)" }}>
                <span style={{ fontSize: 12, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {d.file_name}
                </span>
                <span className="mono-nowrap" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                  {Math.max(1, Math.round(d.file_size / 1024))} KB
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: "auto" }}>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    className="gm-btn gm-btn-aurora gm-btn-sm"
                    onClick={() => setPreviewDoc(d)}
                  >
                    <Eye size={13} /> Preview
                  </button>
                  <a className="gm-btn gm-btn-tonal gm-btn-sm" href={`/api/documents/${d.id}/download`}>
                    <Download size={13} /> Download
                  </a>
                </div>
                <button
                  className="gm-btn gm-btn-err gm-btn-sm"
                  onClick={() =>
                    api.deleteDocument(d.id).then(() => {
                      onToast("Document removed");
                      onRefresh();
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {previewDoc && (
          <motion.div
            className="gm-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewDoc(null)}
          >
            <motion.div
              className="gm-dialog"
              style={{ maxWidth: 820 }}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="gm-tag">{previewDoc.doc_number}</span>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{previewDoc.title}</span>
                </div>
                <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={() => setPreviewDoc(null)}>
                  <X size={16} />
                </button>
              </div>

              {previewDoc.mime_type.startsWith("image/") ? (
                <img
                  src={`/api/documents/${previewDoc.id}/download?inline=1`}
                  alt={previewDoc.title}
                  style={{ maxWidth: "100%", maxHeight: "65vh", borderRadius: 12, display: "block", margin: "0 auto" }}
                />
              ) : previewDoc.mime_type === "application/pdf" || /\.pdf$/i.test(previewDoc.file_name) ? (
                <iframe
                  src={`/api/documents/${previewDoc.id}/download?inline=1`}
                  title={previewDoc.title}
                  style={{ width: "100%", height: "65vh", border: "1px solid var(--border-card)", borderRadius: 12 }}
                />
              ) : (
                <pre
                  style={{
                    background: "var(--bg-tonal)",
                    padding: 16,
                    borderRadius: 12,
                    maxHeight: "60vh",
                    overflow: "auto",
                    fontFamily: "var(--font-mono)",
                    fontSize: 12.5,
                    whiteSpace: "pre-wrap",
                    margin: 0,
                  }}
                >
                  {previewText ?? "Loading preview..."}
                </pre>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
                <a className="gm-btn gm-btn-aurora gm-btn-sm" href={`/api/documents/${previewDoc.id}/download`}>
                  <Download size={13} /> Download Original
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function SchedulesView({
  schedules,
  assets,
  onRefresh,
  onToast,
}: BaseProps & { schedules: MaintenanceSchedule[] }) {
  const assetLabel = useAssetLabel(assets);

  return (
    <div className="ks-cards-2col">
      {schedules.map((s) => {
        const dt = new Date(s.next_due_date);
        const month = Number.isNaN(dt.getTime())
          ? "DUE"
          : dt.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
        const day = Number.isNaN(dt.getTime()) ? "--" : dt.getDate();

        return (
          <div key={s.id} className="ks-item-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="ks-cal-badge">
                  <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.06em" }}>{month}</span>
                  <span style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.1 }}>{day}</span>
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <span className="gm-tag">{s.maintenance_type}</span>
                    <span className="gm-tag">Every {s.frequency_days}d</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14.5 }}>{s.title}</div>
                </div>
              </div>
              <span className={chipClass(s.status)}>{formatLabel(s.status)}</span>
            </div>

            <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
              {assetLabel(s.asset_id)} · {s.assigned_team}
            </div>

            {s.checklist && (
              <div style={{ fontSize: 12.5, lineHeight: 1.45, color: "var(--text-muted)", paddingTop: 6, borderTop: "1px solid var(--border-subtle)" }}>
                {s.checklist}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: "auto" }}>
              <span className="mono-nowrap" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                Due {s.next_due_date}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  className="gm-btn gm-btn-aurora gm-btn-sm"
                  onClick={() =>
                    api.completeSchedule(s.id).then(() => {
                      onToast("Cycle completed — next due date updated");
                      onRefresh();
                    })
                  }
                >
                  <CheckCircle2 size={13} /> Complete Cycle
                </button>
                <button
                  className="gm-btn gm-btn-err gm-btn-sm"
                  onClick={() =>
                    api.deleteSchedule(s.id).then(() => {
                      onToast("Schedule deleted");
                      onRefresh();
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BreakdownsView({
  breakdowns,
  assets,
  onRefresh,
  onToast,
}: BaseProps & { breakdowns: BreakdownLog[] }) {
  const [severityFilter, setSeverityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const assetLabel = useAssetLabel(assets);

  const filtered =
    severityFilter === "All"
      ? breakdowns
      : breakdowns.filter((b) => b.severity.toLowerCase() === severityFilter.toLowerCase());

  const activeBD = filtered.find((b) => b.id === selectedId) ?? filtered[0] ?? null;

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {["All", "critical", "major", "minor"].map((sev) => (
            <button
              key={sev}
              className={`gm-chip ${severityFilter === sev ? "active" : ""}`}
              onClick={() => setSeverityFilter(sev)}
            >
              {sev === "All" ? `All Incidents (${breakdowns.length})` : formatLabel(sev)}
            </button>
          ))}
        </div>
        <a className="gm-btn gm-btn-tonal gm-btn-sm" href="/api/export/breakdowns" download>
          <Download size={13} /> Export CSV
        </a>
      </div>

      <div className="ag-split-view">
        <div className="ks-cards-2col">
          {filtered.map((b) => (
            <div
              key={b.id}
              className={`ks-item-card clickable ${activeBD?.id === b.id ? "selected" : ""}`}
              onClick={() => setSelectedId(b.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="gm-tag">{b.incident_code}</span>
                <span className={chipClass(b.status)}>{formatLabel(b.status)}</span>
              </div>

              <div>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{b.title}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3 }}>
                  {assetLabel(b.asset_id)}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  marginTop: "auto",
                  paddingTop: 10,
                  borderTop: "1px solid var(--border-hairline)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span className={chipClass(b.severity)}>{formatLabel(b.severity)}</span>
                  <span className="gm-tag">
                    <Clock size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />
                    {b.downtime_hours}h
                  </span>
                </div>
                <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                  {b.reported_by}
                </span>
              </div>
            </div>
          ))}
        </div>

        <aside className="ag-inspector">
          {activeBD ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span className="gm-tag">{activeBD.incident_code}</span>
                <span className={chipClass(activeBD.status)}>{formatLabel(activeBD.status)}</span>
              </div>
              <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 600 }}>{activeBD.title}</h3>
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 14 }}>
                {assetLabel(activeBD.asset_id)} · {activeBD.downtime_hours}h downtime
              </div>

              <div className="ag-inspector-section">
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Symptoms</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{activeBD.symptoms || "—"}</div>
              </div>

              <div className="ag-inspector-section">
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Root Cause (RCA)</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{activeBD.root_cause || "Pending investigation"}</div>
              </div>

              <div className="ag-inspector-section">
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Corrective Action</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{activeBD.corrective_action || "—"}</div>
              </div>

              <div className="ag-inspector-row">
                <span>Severity</span>
                <span className={chipClass(activeBD.severity)}>{formatLabel(activeBD.severity)}</span>
              </div>
              <div className="ag-inspector-row">
                <span>Reported By</span>
                <strong>{activeBD.reported_by}</strong>
              </div>
              {activeBD.parts_replaced && (
                <div className="ag-inspector-row">
                  <span>Parts Replaced</span>
                  <strong>{activeBD.parts_replaced}</strong>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                {activeBD.status !== "resolved" && (
                  <button
                    className="gm-btn gm-btn-aurora"
                    style={{ flex: 1 }}
                    onClick={() =>
                      api
                        .updateBreakdown(activeBD.id, {
                          status: "resolved",
                          resolved_at: new Date().toISOString(),
                        })
                        .then(() => {
                          onToast("Incident resolved");
                          onRefresh();
                        })
                    }
                  >
                    <Wrench size={14} /> Resolve Incident
                  </button>
                )}
                <button
                  className="gm-btn gm-btn-err"
                  onClick={() =>
                    api.deleteBreakdown(activeBD.id).then(() => {
                      onToast("Incident deleted");
                      onRefresh();
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </>
          ) : (
            <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Select an incident to inspect RCA.</div>
          )}
        </aside>
      </div>
    </>
  );
}
