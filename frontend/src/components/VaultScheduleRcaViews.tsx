import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileCode2,
  FileText,
  GitBranch,
  LayoutGrid,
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

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d + days);
  return toIsoDate(dt);
}

interface CalendarEventItem {
  schedule: MaintenanceSchedule;
  dateStr: string;
  isProjected: boolean;
}

export function SchedulesView({
  schedules,
  assets,
  onRefresh,
  onToast,
}: BaseProps & { schedules: MaintenanceSchedule[] }) {
  const assetLabel = useAssetLabel(assets);
  const [viewMode, setViewMode] = useState<"calendar" | "cards">("calendar");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedScheduleId, setSelectedScheduleId] = useState<number | null>(
    schedules[0]?.id ?? null
  );
  const [selectedDate, setSelectedDate] = useState<string>(() => toIsoDate(new Date()));

  const todayIso = toIsoDate(new Date());

  const filtered = useMemo(() => {
    if (statusFilter === "All") return schedules;
    return schedules.filter((s) => s.status.toLowerCase() === statusFilter.toLowerCase());
  }, [schedules, statusFilter]);

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((s) => s.id === selectedScheduleId)) {
      setSelectedScheduleId(filtered[0].id);
    }
  }, [filtered, selectedScheduleId]);

  const activeSchedule =
    filtered.find((s) => s.id === selectedScheduleId) ?? filtered[0] ?? null;

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  const startWeekday = monthStart.getDay(); // 0=Sun..6=Sat
  const daysInMonth = monthEnd.getDate();

  const calendarCells = useMemo(() => {
    const cells: Array<{ date: Date; iso: string; inMonth: boolean }> = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
    }
    for (let dNum = 1; dNum <= daysInMonth; dNum++) {
      const d = new Date(year, month, dNum);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const idx = cells.length - (startWeekday + daysInMonth) + 1;
      const d = new Date(year, month + 1, idx);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
    }
    return cells;
  }, [year, month, startWeekday, daysInMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    const gridStartIso = calendarCells[0]?.iso ?? "";
    const gridEndIso = calendarCells[calendarCells.length - 1]?.iso ?? "";

    const pushEvent = (dateStr: string, item: CalendarEventItem) => {
      const arr = map.get(dateStr) ?? [];
      arr.push(item);
      map.set(dateStr, arr);
    };

    for (const s of filtered) {
      const due = s.next_due_date.slice(0, 10);
      if (due >= gridStartIso && due <= gridEndIso) {
        pushEvent(due, { schedule: s, dateStr: due, isProjected: false });
      }
      // Project recurring occurrences forward within the visible grid
      if (s.frequency_days >= 1) {
        let next = addDaysIso(due, s.frequency_days);
        let guard = 0;
        while (next <= gridEndIso && guard < 12) {
          if (next >= gridStartIso) {
            pushEvent(next, { schedule: s, dateStr: next, isProjected: true });
          }
          next = addDaysIso(next, s.frequency_days);
          guard++;
        }
      }
    }
    return map;
  }, [filtered, calendarCells]);

  const handleExportIcs = () => {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Asahimas Data Bank//PM Schedule//EN",
    ];
    for (const s of filtered) {
      const stamp = s.next_due_date.replace(/-/g, "");
      lines.push(
        "BEGIN:VEVENT",
        `UID:pm-${s.id}@asahimas-databank`,
        `DTSTART;VALUE=DATE:${stamp}`,
        `SUMMARY:[${s.maintenance_type}] ${s.title}`,
        `DESCRIPTION:${assetLabel(s.asset_id)} | Team: ${s.assigned_team} | ${s.checklist || ""}`,
        "END:VEVENT"
      );
    }
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "asahimas_pm_schedule.ics";
    a.click();
    URL.revokeObjectURL(url);
    onToast("Exported PM calendar (.ics)");
  };

  const dayEvents = eventsByDate.get(selectedDate) ?? [];

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {["All", "overdue", "scheduled", "in_progress"].map((st) => (
            <button
              key={st}
              type="button"
              className={`gm-chip ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === "All" ? `All PMs (${schedules.length})` : formatLabel(st)}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={handleExportIcs}>
            <Download size={13} /> Export .ICS
          </button>
          <div className="gm-chips">
            <button
              type="button"
              className={`gm-chip ${viewMode === "calendar" ? "active" : ""}`}
              onClick={() => setViewMode("calendar")}
              style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <CalendarIcon size={13} /> Calendar
            </button>
            <button
              type="button"
              className={`gm-chip ${viewMode === "cards" ? "active" : ""}`}
              onClick={() => setViewMode("cards")}
              style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <LayoutGrid size={13} /> Cards
            </button>
          </div>
        </div>
      </div>

      {viewMode === "calendar" ? (
        <div className="ag-split-view">
          <div className="ks-card" style={{ padding: 0, overflow: "hidden", border: "1px solid var(--border-card)" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 18px",
                borderBottom: "1px solid var(--border-hairline)",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <select
                  className="gm-select"
                  aria-label="Select month"
                  value={month}
                  onChange={(e) => setCursor(new Date(year, Number(e.target.value), 1))}
                  style={{ height: 34, fontSize: 13.5, fontWeight: 600, width: "auto", paddingRight: 28 }}
                >
                  {[
                    "January",
                    "February",
                    "March",
                    "April",
                    "May",
                    "June",
                    "July",
                    "August",
                    "September",
                    "October",
                    "November",
                    "December",
                  ].map((mName, idx) => (
                    <option key={mName} value={idx}>
                      {mName}
                    </option>
                  ))}
                </select>
                <select
                  className="gm-select"
                  aria-label="Select year"
                  value={year}
                  onChange={(e) => setCursor(new Date(Number(e.target.value), month, 1))}
                  style={{ height: 34, fontSize: 13.5, fontWeight: 600, width: "auto", paddingRight: 28 }}
                >
                  {Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 3 + i).map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  className="gm-btn gm-btn-tonal gm-btn-sm"
                  onClick={() => setCursor(new Date(year - 1, month, 1))}
                  title="Previous year"
                  aria-label="Previous year"
                >
                  «
                </button>
                <button
                  type="button"
                  className="gm-btn gm-btn-tonal gm-btn-sm"
                  onClick={() => setCursor(new Date(year, month - 1, 1))}
                  title="Previous month"
                  aria-label="Previous month"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  className="gm-btn gm-btn-tonal gm-btn-sm"
                  onClick={() => {
                    const now = new Date();
                    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
                    setSelectedDate(toIsoDate(now));
                  }}
                >
                  Today
                </button>
                <button
                  type="button"
                  className="gm-btn gm-btn-tonal gm-btn-sm"
                  onClick={() => setCursor(new Date(year, month + 1, 1))}
                  title="Next month"
                  aria-label="Next month"
                >
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className="gm-btn gm-btn-tonal gm-btn-sm"
                  onClick={() => setCursor(new Date(year + 1, month, 1))}
                  title="Next year"
                  aria-label="Next year"
                >
                  »
                </button>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                borderBottom: "1px solid var(--border-hairline)",
              }}
            >
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div
                  key={d}
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: "var(--text-muted)",
                    padding: "8px 10px",
                  }}
                >
                  {d}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              }}
            >
              {calendarCells.map((cell, cellIdx) => {
                const items = eventsByDate.get(cell.iso) ?? [];
                const isToday = cell.iso === todayIso;
                const isSelected = cell.iso === selectedDate;
                const isLastCol = (cellIdx + 1) % 7 === 0;
                const isLastRow = cellIdx >= calendarCells.length - 7;
                return (
                  <div
                    key={cell.iso}
                    onClick={() => {
                      setSelectedDate(cell.iso);
                      if (items.length > 0) setSelectedScheduleId(items[0].schedule.id);
                    }}
                    style={{
                      minHeight: 86,
                      padding: "7px 8px",
                      cursor: "pointer",
                      background: isSelected
                        ? "var(--bg-tonal)"
                        : cell.inMonth
                          ? "var(--bg-surface)"
                          : "var(--bg-canvas)",
                      borderRight: isLastCol ? "none" : "1px solid var(--border-hairline)",
                      borderBottom: isLastRow ? "none" : "1px solid var(--border-hairline)",
                      opacity: cell.inMonth ? 1 : 0.42,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 1 }}>
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 99,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 11.5,
                          fontWeight: isToday || isSelected ? 700 : 500,
                          background: isToday ? "#E84D28" : "transparent",
                          color: isToday ? "#FFFFFF" : "var(--text-primary)",
                        }}
                      >
                        {cell.date.getDate()}
                      </span>
                    </div>

                    {items.slice(0, 2).map((ev, idx) => {
                      const isOverdue = !ev.isProjected && ev.schedule.status === "overdue";
                      return (
                        <button
                          key={`${ev.schedule.id}-${idx}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDate(cell.iso);
                            setSelectedScheduleId(ev.schedule.id);
                          }}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            padding: "3px 6px",
                            borderRadius: 5,
                            fontSize: 10.5,
                            fontWeight: 500,
                            lineHeight: 1.35,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            cursor: "pointer",
                            border: "none",
                            background: ev.isProjected
                              ? "var(--bg-tonal)"
                              : isOverdue
                                ? "rgba(239, 68, 68, 0.12)"
                                : "rgba(232, 77, 40, 0.11)",
                            color: ev.isProjected
                              ? "var(--text-secondary)"
                              : isOverdue
                                ? "var(--pill-err-fg)"
                                : "#C23B1B",
                          }}
                          title={`${ev.schedule.title} (${assetLabel(ev.schedule.asset_id)})`}
                        >
                          {ev.schedule.title}
                        </button>
                      );
                    })}
                    {items.length > 2 && (
                      <div style={{ fontSize: 10, color: "var(--text-muted)", paddingLeft: 4 }}>
                        +{items.length - 2} more
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeSchedule ? (
              <motion.aside
                key={`${activeSchedule.id}-${selectedDate}`}
                className="ag-inspector"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.18 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="gm-tag">{activeSchedule.maintenance_type}</span>
                  <span className={chipClass(activeSchedule.status)}>{formatLabel(activeSchedule.status)}</span>
                </div>

                <div>
                  <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>{activeSchedule.title}</h3>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
                    {assetLabel(activeSchedule.asset_id)}
                  </div>
                </div>

                <div className="ag-inspector-row">
                  <span>Next Due Date</span>
                  <strong className="mono-nowrap">{activeSchedule.next_due_date}</strong>
                </div>
                <div className="ag-inspector-row">
                  <span>Frequency</span>
                  <strong>Every {activeSchedule.frequency_days} days</strong>
                </div>
                <div className="ag-inspector-row">
                  <span>Assigned Team</span>
                  <strong>{activeSchedule.assigned_team}</strong>
                </div>
                <div className="ag-inspector-row">
                  <span>Priority</span>
                  <span className={chipClass(activeSchedule.priority)}>{formatLabel(activeSchedule.priority)}</span>
                </div>

                {activeSchedule.checklist && (
                  <div className="ag-inspector-section">
                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>PM Checklist</div>
                    <div style={{ fontSize: 13, lineHeight: 1.5 }}>{activeSchedule.checklist}</div>
                  </div>
                )}

                {dayEvents.length > 1 && (
                  <div className="ag-inspector-section" style={{ gap: 6 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>
                      Events on {selectedDate} ({dayEvents.length})
                    </div>
                    {dayEvents.map((ev, i) => (
                      <button
                        key={`${ev.schedule.id}-day-${i}`}
                        type="button"
                        className={`gm-btn gm-btn-sm ${ev.schedule.id === activeSchedule.id ? "gm-btn-aurora" : "gm-btn-tonal"}`}
                        style={{ justifyContent: "space-between" }}
                        onClick={() => setSelectedScheduleId(ev.schedule.id)}
                      >
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {ev.schedule.title}
                        </span>
                        <span style={{ fontSize: 10.5, opacity: 0.85 }}>{ev.schedule.maintenance_type}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="ag-inspector-section" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="gm-btn gm-btn-aurora gm-btn-sm"
                    onClick={() =>
                      api.completeSchedule(activeSchedule.id).then(() => {
                        onToast("Cycle completed — next due date updated");
                        onRefresh();
                      })
                    }
                  >
                    <CheckCircle2 size={13} /> Complete Cycle
                  </button>
                  <button
                    type="button"
                    className="gm-btn gm-btn-err gm-btn-sm"
                    style={{ marginLeft: "auto" }}
                    onClick={() =>
                      api.deleteSchedule(activeSchedule.id).then(() => {
                        onToast("Schedule deleted");
                        onRefresh();
                      })
                    }
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </motion.aside>
            ) : (
              <aside className="ag-inspector" style={{ justifyContent: "center", alignItems: "center", color: "var(--text-muted)", textAlign: "center" }}>
                No PM schedules match this filter.
              </aside>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="ks-cards-2col">
          {filtered.map((s) => {
            const dt = new Date(s.next_due_date);
            const monthLbl = Number.isNaN(dt.getTime())
              ? "DUE"
              : dt.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
            const day = Number.isNaN(dt.getTime()) ? "--" : dt.getDate();

            return (
              <div key={s.id} className="ks-item-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div className="ks-cal-badge">
                      <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.06em" }}>{monthLbl}</span>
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
                      type="button"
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
                      type="button"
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
      )}
    </>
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
