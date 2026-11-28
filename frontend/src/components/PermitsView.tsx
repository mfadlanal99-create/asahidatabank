import { useState } from "react";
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

function permitAccent(type: string): string {
  const t = type.toLowerCase();
  if (t.includes("loto") || t.includes("electrical")) return "#EF4444";
  if (t.includes("hot")) return "#E84D28";
  if (t.includes("confined")) return "#F59E0B";
  return "#6366F1";
}

export function PermitsView({
  permits,
  assets,
  workOrders,
  onRefresh,
  onToast,
}: PermitsViewProps) {
  const [statusFilter, setStatusFilter] = useState("All");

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

      <div className="ks-cards-2col">
        {filtered.map((p) => {
          const linkedWo = woCode(p.work_order_id);
          return (
            <div key={p.id} className="ks-item-card">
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

              {/* Monospace LOTO Isolation Tag Block */}
              <div className="ks-subtile" style={{ gap: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10.5, fontWeight: 600, color: "var(--text-muted)" }}>
                  <Lock size={11} /> LOTO ISOLATION POINTS
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, wordBreak: "break-word" }}>
                  {p.isolation_points || "Standard mechanical/electrical isolation"}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: "auto" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
                  <span>{p.issued_to || "Crew"}</span>
                  <ArrowRight size={12} color="var(--text-muted)" />
                  <span style={{ fontWeight: 500 }}>{p.approved_by}</span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {p.status === "active" && (
                    <button className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => handleClear(p)}>
                      <ShieldCheck size={13} /> Clear LOTO
                    </button>
                  )}
                  <button
                    className="gm-btn gm-btn-err gm-btn-sm"
                    onClick={() =>
                      api.deletePermit(p.id).then(() => {
                        onToast(`${p.permit_number} deleted`);
                        onRefresh();
                      })
                    }
                    title="Delete permit"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
