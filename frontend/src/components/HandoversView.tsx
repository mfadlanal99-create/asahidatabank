import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Trash2 } from "lucide-react";
import { api } from "../api";
import type { ShiftHandover, UserProfile } from "../types";
import { chipClass, formatLabel } from "../utils";

interface HandoversViewProps {
  handovers: ShiftHandover[];
  user: UserProfile;
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

export function HandoversView({
  handovers,
  user,
  onRefresh,
  onToast,
}: HandoversViewProps) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [shiftFilter, setShiftFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filtered = handovers.filter((h) => {
    if (statusFilter !== "All" && h.status !== statusFilter) return false;
    if (shiftFilter !== "All" && h.shift_code !== shiftFilter) return false;
    return true;
  });

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((h) => h.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const active = filtered.find((h) => h.id === selectedId) ?? filtered[0] ?? null;

  const handleAck = async (h: ShiftHandover) => {
    await api.acknowledgeHandover(h.id, user.full_name);
    onToast(`${h.shift_code} handover acknowledged`);
    onRefresh();
  };

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {["All", "pending_ack", "acknowledged"].map((st) => (
            <button
              key={st}
              className={`gm-chip ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === "All" ? `All Logs (${handovers.length})` : formatLabel(st)}
            </button>
          ))}
        </div>
        <div className="gm-chips">
          {["All", "Shift A", "Shift B", "Shift C"].map((sh) => (
            <button
              key={sh}
              className={`gm-chip ${shiftFilter === sh ? "active" : ""}`}
              onClick={() => setShiftFilter(sh)}
            >
              {sh}
            </button>
          ))}
        </div>
      </div>

      <div className="ag-split-view">
        <div className="ks-cards-2col">
          {filtered.length === 0 && (
            <div className="ks-item-card" style={{ gridColumn: "1 / -1", alignItems: "center", textAlign: "center", padding: "36px 20px", color: "var(--text-muted)" }}>
              No shift handover logs match the current filter.
            </div>
          )}
          {filtered.map((h) => (
            <div
              key={h.id}
              className={`ks-item-card clickable ${active?.id === h.id ? "selected" : ""}`}
              onClick={() => setSelectedId(h.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span className="gm-tag">{h.shift_code}</span>
                  <span className="gm-tag">{h.plant_area}</span>
                </div>
                <span className={chipClass(h.status)}>{formatLabel(h.status)}</span>
              </div>

              <div style={{ fontSize: 13.5, fontWeight: 500, lineHeight: 1.45, color: "var(--text-primary)" }}>
                {h.summary}
              </div>

              {h.critical_alerts && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--pill-err-fg)" }}>
                  <AlertTriangle size={13} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {h.critical_alerts}
                  </span>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 4, fontSize: 12, color: "var(--text-secondary)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span>{h.outgoing_lead}</span>
                  <ArrowRight size={12} color="var(--text-muted)" />
                  <span style={{ fontWeight: 500 }}>{h.incoming_lead || "Pending"}</span>
                </div>
                <span className="mono-nowrap" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                  <Clock size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />
                  {new Date(h.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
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
                <span className="gm-tag">{active.shift_code}</span>
                <span className={chipClass(active.status)}>{formatLabel(active.status)}</span>
              </div>

              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{active.plant_area}</h3>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
                  {active.outgoing_lead} → {active.incoming_lead || "Awaiting incoming lead"}
                </div>
              </div>

              <div className="ag-inspector-section">
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Shift Summary</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{active.summary}</div>
              </div>

              <div className="ag-inspector-section">
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Critical Alerts</div>
                <div style={{ fontSize: 13, lineHeight: 1.5, color: active.critical_alerts ? "var(--pill-err-fg)" : "var(--text-secondary)" }}>
                  {active.critical_alerts || "None reported"}
                </div>
              </div>

              <div className="ag-inspector-section">
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Standby Equipment</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{active.standby_equipment || "Normal standby"}</div>
              </div>

              <div className="ag-inspector-row">
                <span>Logged</span>
                <strong className="mono-nowrap">{new Date(active.created_at).toLocaleString()}</strong>
              </div>

              <div className="ag-inspector-section" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                {active.status === "pending_ack" && (
                  <button className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => handleAck(active)}>
                    <CheckCircle2 size={13} /> Acknowledge Handover
                  </button>
                )}
                <button
                  className="gm-btn gm-btn-err gm-btn-sm"
                  style={{ marginLeft: "auto" }}
                  onClick={() =>
                    api.deleteHandover(active.id).then(() => {
                      onToast("Handover log deleted");
                      onRefresh();
                    })
                  }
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
