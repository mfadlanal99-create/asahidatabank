import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Clock, Columns3, DollarSign, Download, List, Play, Trash2 } from "lucide-react";
import { api } from "../api";
import type { Asset, Vendor, WorkOrder } from "../types";
import { chipClass, formatLabel } from "../utils";

interface WorkOrdersViewProps {
  workOrders: WorkOrder[];
  assets: Asset[];
  vendors: Vendor[];
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

const COLUMNS: { id: string; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
];

const PRIO_COLOR: Record<string, string> = {
  critical: "#EF4444",
  high: "#E84D28",
  medium: "#F59E0B",
  low: "#10B981",
};

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function WorkOrdersView({
  workOrders,
  assets,
  vendors,
  onRefresh,
  onToast,
}: WorkOrdersViewProps) {
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const assetLabel = (id: number) => {
    const a = assets.find((x) => x.id === id);
    return a ? `${a.tag_code} — ${a.name}` : `Asset #${id}`;
  };

  const vendorLabel = (id: number | null) => {
    if (!id) return "Internal Team";
    const v = vendors.find((x) => x.id === id);
    return v ? v.name : `Vendor #${id}`;
  };

  const filtered =
    priorityFilter === "All"
      ? workOrders
      : workOrders.filter((w) => w.priority.toLowerCase() === priorityFilter.toLowerCase());

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((w) => w.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const activeWO = filtered.find((w) => w.id === selectedId) ?? filtered[0] ?? null;

  const handleStatusChange = async (wo: WorkOrder, nextStatus: string) => {
    if (nextStatus === "completed") {
      await api.completeWorkOrder(wo.id, {
        actual_hours: wo.actual_hours || wo.estimated_hours,
        actual_cost_usd: wo.actual_cost_usd || wo.estimated_cost_usd,
        completion_notes: wo.completion_notes || "Completed via CMMS",
      });
      onToast(`${wo.wo_number} marked completed`);
    } else {
      await api.updateWorkOrder(wo.id, { status: nextStatus });
      onToast(`${wo.wo_number} moved to ${formatLabel(nextStatus)}`);
    }
    onRefresh();
  };

  const handleDelete = async (wo: WorkOrder) => {
    await api.deleteWorkOrder(wo.id);
    onToast(`Work order ${wo.wo_number} deleted`);
    onRefresh();
  };

  const stepIndex = (status: string) =>
    status === "completed" ? 2 : status === "in_progress" ? 1 : 0;

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {["All", "critical", "high", "medium", "low"].map((prio) => (
            <button
              key={prio}
              className={`gm-chip ${priorityFilter === prio ? "active" : ""}`}
              onClick={() => setPriorityFilter(prio)}
            >
              {prio === "All" ? "All Priorities" : formatLabel(prio)}
            </button>
          ))}
        </div>

        <div className="gm-chips">
          <button
            className={`gm-chip ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
          >
            <List size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
            Cards
          </button>
          <button
            className={`gm-chip ${viewMode === "kanban" ? "active" : ""}`}
            onClick={() => setViewMode("kanban")}
          >
            <Columns3 size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
            Kanban
          </button>
          <a className="gm-btn gm-btn-tonal gm-btn-sm" href="/api/export/work-orders" download>
            <Download size={13} /> Export CSV
          </a>
        </div>
      </div>

      <div className="ag-split-view">
        {viewMode === "list" ? (
          <div className="ks-cards-2col">
            {filtered.map((wo) => (
              <div
                key={wo.id}
                className={`ks-item-card clickable ${activeWO?.id === wo.id ? "selected" : ""}`}
                onClick={() => setSelectedId(wo.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span className="gm-tag">{wo.wo_number}</span>
                  <span className={chipClass(wo.status)}>{formatLabel(wo.status)}</span>
                </div>

                <div>
                  <div style={{ fontWeight: 600, fontSize: 14.5 }}>{wo.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3 }}>
                    {assetLabel(wo.asset_id)}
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
                    <span className={chipClass(wo.priority)}>{formatLabel(wo.priority)}</span>
                    <span className="gm-tag">
                      <Clock size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />
                      {wo.actual_hours || wo.estimated_hours}h
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div className="ks-avatar-circle" title={wo.assigned_to}>
                      {initials(wo.assigned_to)}
                    </div>
                    <span className="gm-tag">
                      <DollarSign size={11} style={{ verticalAlign: "middle", marginRight: 1 }} />
                      {(wo.actual_cost_usd || wo.estimated_cost_usd).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="gm-kanban-grid">
            {COLUMNS.map((col) => {
              const items = filtered.filter((w) => w.status === col.id);
              return (
                <div key={col.id} className="gm-kanban-col">
                  <div className="gm-kanban-header">
                    <span>{col.label}</span>
                    <span className="gm-tag">{items.length}</span>
                  </div>
                  {items.map((wo) => (
                    <div
                      key={wo.id}
                      className={`gm-kanban-card ${activeWO?.id === wo.id ? "selected" : ""}`}
                      onClick={() => setSelectedId(wo.id)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="gm-tag">{wo.wo_number}</span>
                        <span className={chipClass(wo.priority)}>{formatLabel(wo.priority)}</span>
                      </div>
                      <div style={{ fontWeight: 500, fontSize: 13.5 }}>{wo.title}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{wo.assigned_to}</div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeWO && (
            <motion.aside
              key={activeWO.id}
              className="ag-inspector"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.18 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="gm-tag">{activeWO.wo_number}</span>
                <span className={chipClass(activeWO.status)}>{formatLabel(activeWO.status)}</span>
              </div>

              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{activeWO.title}</h3>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                  {assetLabel(activeWO.asset_id)}
                </div>
              </div>

              {/* 3-Step Visual Progress Stepper */}
              <div className="ag-inspector-section">
                <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text-muted)" }}>
                  Workflow Stage
                </div>
                <div className="ks-step-track">
                  {["Open", "In Progress", "Completed"].map((label, idx) => {
                    const cur = stepIndex(activeWO.status);
                    const cls = idx < cur ? "done" : idx === cur ? "current" : "";
                    return (
                      <div key={label} className="ks-step-node">
                        <div className={`ks-step-bar ${cls}`} />
                        <span className={`ks-step-label ${idx <= cur ? "active" : ""}`}>{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="ag-inspector-section">
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Priority</span>
                  <span className={chipClass(activeWO.priority)}>{formatLabel(activeWO.priority)}</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Work Type</span>
                  <span className="ag-kv-val">{formatLabel(activeWO.work_type)}</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Technician</span>
                  <span className="ag-kv-val">{activeWO.assigned_to}</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Contractor</span>
                  <span className="ag-kv-val">{vendorLabel(activeWO.vendor_id)}</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Due Date</span>
                  <span className="ag-kv-val mono-nowrap" style={{ fontSize: 12 }}>
                    {activeWO.due_date || "Not set"}
                  </span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Hours (Est / Act)</span>
                  <span className="ag-kv-val mono-nowrap" style={{ fontSize: 12 }}>
                    {activeWO.estimated_hours}h / {activeWO.actual_hours}h
                  </span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Cost (Est / Act)</span>
                  <span className="ag-kv-val mono-nowrap" style={{ fontSize: 12 }}>
                    ${activeWO.estimated_cost_usd.toLocaleString()} / ${activeWO.actual_cost_usd.toLocaleString()}
                  </span>
                </div>
              </div>

              {activeWO.description && (
                <div className="ag-inspector-section">
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Scope</div>
                  <div style={{ fontSize: 13, lineHeight: 1.5 }}>{activeWO.description}</div>
                </div>
              )}

              <div className="ag-inspector-section" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {activeWO.status === "open" && (
                  <button
                    className="gm-btn gm-btn-tonal gm-btn-sm"
                    onClick={() => handleStatusChange(activeWO, "in_progress")}
                  >
                    <Play size={13} /> Start Work
                  </button>
                )}
                {activeWO.status !== "completed" && (
                  <button
                    className="gm-btn gm-btn-aurora gm-btn-sm"
                    onClick={() => handleStatusChange(activeWO, "completed")}
                  >
                    <CheckCircle2 size={13} /> Complete
                  </button>
                )}
                <button
                  className="gm-btn gm-btn-err gm-btn-sm"
                  style={{ marginLeft: "auto" }}
                  onClick={() => handleDelete(activeWO)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
