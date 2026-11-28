import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { api } from "../api";
import type { Asset, SafetyPermit, WorkOrder } from "../types";
import { chipClass, formatLabel } from "../utils";

interface PermitsViewProps {
  permits: SafetyPermit[];
  assets: Asset[];
  workOrders: WorkOrder[];
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

export function PermitsView({
  permits,
  assets,
  workOrders,
  onRefresh,
  onToast,
}: PermitsViewProps) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const assetLabel = (id: number) => {
    const a = assets.find((x) => x.id === id);
    return a ? `${a.tag_code} — ${a.name}` : `Asset #${id}`;
  };

  const woCode = (id: number | null) => {
    if (!id) return null;
    return workOrders.find((w) => w.id === id)?.wo_number ?? `WO #${id}`;
  };

  const filtered =
    statusFilter === "All"
      ? permits
      : permits.filter((p) => p.status.toLowerCase() === statusFilter.toLowerCase());

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((p) => p.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const active = filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  const handleClear = async (permit: SafetyPermit) => {
    await api.clearPermit(permit.id);
    onToast(`${permit.permit_number} LOTO cleared`);
    onRefresh();
  };

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {["All", "active", "cleared", "expired"].map((st) => (
            <button
              key={st}
              className={`gm-chip ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === "All" ? `All Permits (${permits.length})` : formatLabel(st)}
            </button>
          ))}
        </div>
      </div>

      <div className="ag-split-view">
        <div className="ks-cards-2col">
          {filtered.length === 0 && (
            <div className="ks-item-card" style={{ gridColumn: "1 / -1", alignItems: "center", textAlign: "center", padding: "36px 20px", color: "var(--text-muted)" }}>
              No safety permits match this filter.
            </div>
          )}
          {filtered.map((p) => {
            const linkedWo = woCode(p.work_order_id);
            return (
              <div
                key={p.id}
                className={`ks-item-card clickable ${active?.id === p.id ? "selected" : ""}`}
                onClick={() => setSelectedId(p.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="gm-tag">{p.permit_number}</span>
                    <span className="gm-tag">{p.permit_type}</span>
                    {linkedWo && <span className="gm-tag">{linkedWo}</span>}
                  </div>
                  <span className={chipClass(p.status)}>{formatLabel(p.status)}</span>
                </div>

                <div>
                  <div style={{ fontWeight: 600, fontSize: 14.5 }}>{assetLabel(p.asset_id)}</div>
                  {p.hazard_summary && (
                    <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }}>
                      {p.hazard_summary}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: "auto", paddingTop: 4, fontSize: 12, color: "var(--text-secondary)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span>{p.issued_to || "Crew"}</span>
                    <ArrowRight size={12} color="var(--text-muted)" />
                    <span style={{ fontWeight: 500 }}>{p.approved_by}</span>
                  </div>
                  {p.isolation_points && (
                    <span className="mono-nowrap" style={{ fontSize: 11, color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Lock size={11} /> LOTO
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {active && (
            <motion.aside
              key={active.id}
              className="ag-inspector"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.18 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="gm-tag">{active.permit_number}</span>
                <span className={chipClass(active.status)}>{formatLabel(active.status)}</span>
              </div>

              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{assetLabel(active.asset_id)}</h3>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
                  {active.permit_type}
                  {woCode(active.work_order_id) ? ` · ${woCode(active.work_order_id)}` : ""}
                </div>
              </div>

              {active.hazard_summary && (
                <div className="ag-inspector-section">
                  <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Hazard Summary</div>
                  <div style={{ fontSize: 13, lineHeight: 1.5 }}>{active.hazard_summary}</div>
                </div>
              )}

              <div className="ag-inspector-section">
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>
                  <Lock size={11} /> LOTO Isolation Points
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, lineHeight: 1.5, wordBreak: "break-word" }}>
                  {active.isolation_points || "Standard mechanical/electrical isolation"}
                </div>
              </div>

              <div className="ag-inspector-row">
                <span>Issued To</span>
                <strong>{active.issued_to || "Crew"}</strong>
              </div>
              <div className="ag-inspector-row">
                <span>Approved By</span>
                <strong>{active.approved_by}</strong>
              </div>

              <div className="ag-inspector-section" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                {active.status === "active" && (
                  <button className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => handleClear(active)}>
                    <ShieldCheck size={13} /> Clear LOTO
                  </button>
                )}
                <button
                  className="gm-btn gm-btn-err gm-btn-sm"
                  style={{ marginLeft: "auto" }}
                  onClick={() =>
                    api.deletePermit(active.id).then(() => {
                      onToast(`${active.permit_number} deleted`);
                      onRefresh();
                    })
                  }
                  title="Delete permit"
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
