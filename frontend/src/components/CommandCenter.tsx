import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Lock, PackageCheck, ShieldCheck, X } from "lucide-react";
import { api } from "../api";
import type {
  ActivityItem,
  Asset,
  BreakdownLog,
  DashboardSummary,
  MaintenanceSchedule,
  PurchaseOrder,
  ReliabilityAnalytics,
  SafetyPermit,
  SparePart,
  WorkOrder,
} from "../types";
import { chipClass, formatLabel, type Tab } from "../utils";

type ReviewItem =
  | { kind: "wo"; data: WorkOrder }
  | { kind: "permit"; data: SafetyPermit }
  | { kind: "po"; data: PurchaseOrder };

interface CommandCenterProps {
  summary: DashboardSummary;
  assets: Asset[];
  schedules: MaintenanceSchedule[];
  breakdowns: BreakdownLog[];
  workOrders: WorkOrder[];
  parts: SparePart[];
  purchaseOrders: PurchaseOrder[];
  permits: SafetyPermit[];
  activity: ActivityItem[];
  analytics: ReliabilityAnalytics | null;
  onNavigate: (tab: Tab) => void;
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

export function CommandCenter({
  summary,
  assets,
  schedules,
  workOrders,
  parts,
  purchaseOrders,
  permits,
  activity,
  analytics,
  onNavigate,
  onRefresh,
  onToast,
}: CommandCenterProps) {
  const [reviewItem, setReviewItem] = useState<ReviewItem | null>(null);

  const assetLabel = (id: number) => {
    const a = assets.find((x) => x.id === id);
    return a ? `${a.tag_code} — ${a.name}` : `Asset #${id}`;
  };

  const partLabel = (id: number) => {
    const p = parts.find((x) => x.id === id);
    return p ? `${p.part_number} — ${p.name}` : `Part #${id}`;
  };
  const uptimePct =
    summary.total_assets > 0
      ? Math.round((summary.operational_assets / summary.total_assets) * 100)
      : 100;

  const openWOs = workOrders.filter((w) => w.status !== "completed" && w.status !== "cancelled");
  const activePermits = permits.filter((p) => p.status === "active");
  const draftOrOrderedPOs = purchaseOrders.filter((po) => po.status !== "received");
  const waitingTotal = openWOs.length + activePermits.length;

  const miniBars = [68, 74, 72, 85, 81, 88, uptimePct];
  const scheduledOk = Math.max(0, summary.total_schedules - summary.overdue_schedules);
  const scheduledPct =
    summary.total_schedules > 0 ? Math.round((scheduledOk / summary.total_schedules) * 100) : 100;

  const ringColors = ["#6366F1", "#E84D28", "#10B981", "#F59E0B", "#0EA5E9"];

  return (
    <>
      {/* Row 1: Top KPI Strip — 4 Equal-Height White Cards */}
      <div className="ks-row-1">
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0 }}
          className="ks-card ks-kpi-card"
          onClick={() => onNavigate("assets")}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--text-secondary)" }}>
              Fleet Uptime
            </span>
            <span className="status-chip chip-ok">{summary.operational_assets}/{summary.total_assets}</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
            <div className="ks-kpi-val">{uptimePct}%</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 28 }}>
              {miniBars.map((v, i) => (
                <motion.span
                  key={i}
                  initial={{ height: "15%" }}
                  animate={{ height: `${Math.max(20, v)}%` }}
                  transition={{ duration: 0.45, delay: 0.05 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: 5,
                    borderRadius: 3,
                    background:
                      i === miniBars.length - 1
                        ? "linear-gradient(180deg, #FB7185 0%, var(--accent-coral) 100%)"
                        : "var(--ink-150)",
                  }}
                />
              ))}
            </div>
          </div>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.04 }}
          className="ks-card ks-kpi-card"
          onClick={() => onNavigate("work_orders")}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--text-secondary)" }}>
              Pending Actions
            </span>
            <span className="status-chip chip-warn">{activePermits.length} LOTO</span>
          </div>
          <div className="ks-kpi-val">{waitingTotal}</div>
          {(() => {
            const totalPending = Math.max(1, openWOs.length + activePermits.length + draftOrOrderedPOs.length);
            const woPct = Math.round((openWOs.length / totalPending) * 100);
            const lotoPct = Math.round((activePermits.length / totalPending) * 100);
            const poPct = Math.max(0, 100 - woPct - lotoPct);
            return (
              <>
                <div
                  style={{
                    display: "flex",
                    gap: 3,
                    height: 8,
                    width: "100%",
                    borderRadius: 999,
                    overflow: "hidden",
                    background: "var(--bg-subtile)",
                  }}
                >
                  {woPct > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${woPct}%` }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      style={{ height: "100%", borderRadius: 999, background: "#F59E0B" }}
                    />
                  )}
                  {lotoPct > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${lotoPct}%` }}
                      transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                      style={{ height: "100%", borderRadius: 999, background: "#E84D28" }}
                    />
                  )}
                  {poPct > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${poPct}%` }}
                      transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                      style={{ height: "100%", borderRadius: 999, background: "#6366F1" }}
                    />
                  )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}>
                  <span>{openWOs.length} WOs · {activePermits.length} LOTO</span>
                  <span>{draftOrOrderedPOs.length} POs</span>
                </div>
              </>
            );
          })()}
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.08 }}
          className="ks-card ks-kpi-card"
          onClick={() => onNavigate("schedules")}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--text-secondary)" }}>
              PM Compliance
            </span>
            <span className="status-chip chip-err">{summary.overdue_schedules} overdue</span>
          </div>
          <div className="ks-kpi-val">{summary.pm_compliance_pct}%</div>
          {(() => {
            const totalS = Math.max(1, summary.total_schedules);
            const onTrackCount = Math.max(0, summary.total_schedules - summary.overdue_schedules - summary.due_soon_schedules);
            const onTrackPct = Math.round((onTrackCount / totalS) * 100);
            const dueSoonPct = Math.round((summary.due_soon_schedules / totalS) * 100);
            const overduePct = Math.max(0, 100 - onTrackPct - dueSoonPct);
            return (
              <>
                <div
                  style={{
                    display: "flex",
                    gap: 3,
                    height: 8,
                    width: "100%",
                    borderRadius: 999,
                    overflow: "hidden",
                    background: "var(--bg-subtile)",
                  }}
                >
                  {onTrackPct > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${onTrackPct}%` }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      style={{ height: "100%", borderRadius: 999, background: "#10B981" }}
                    />
                  )}
                  {dueSoonPct > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${dueSoonPct}%` }}
                      transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                      style={{ height: "100%", borderRadius: 999, background: "#0EA5E9" }}
                    />
                  )}
                  {overduePct > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${overduePct}%` }}
                      transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        height: "100%",
                        borderRadius: 999,
                        background:
                          "repeating-linear-gradient(135deg, #EF4444, #EF4444 4px, rgba(239,68,68,0.45) 4px, rgba(239,68,68,0.45) 8px)",
                      }}
                    />
                  )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}>
                  <span>{onTrackCount} on track · {summary.due_soon_schedules} due</span>
                  <span>{summary.overdue_schedules} late</span>
                </div>
              </>
            );
          })()}
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.12 }}
          className="ks-card ks-kpi-card"
          onClick={() => onNavigate("parts")}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--text-secondary)" }}>
              Maintenance Spend
            </span>
            <span className="status-chip chip-ok">MTTR {summary.mttr_hours}h</span>
          </div>
          <div className="ks-kpi-val">${summary.total_maintenance_cost.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {summary.low_stock_parts} low-stock SKUs · {summary.active_vendors} vendors
          </div>
        </motion.button>
      </div>

      {/* Row 2: Hero Row — 1.85fr Plant Activity Clock + 1fr Waiting For You Queue */}
      <div className="ks-row-2">
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.08 }}
          className="ks-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Plant activity today</h2>
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>
                24-hour concentric area rings &amp; live event stream
              </div>
            </div>
            <span className="gm-tag">{activity.length} events</span>
          </div>

          <div className="ks-clock-split">
            <div style={{ display: "flex", justifyContent: "center" }}>
              <svg width="210" height="210" viewBox="0 0 210 210">
                {[88, 68, 48, 28].map((r, idx) => (
                  <circle
                    key={r}
                    cx="105"
                    cy="105"
                    r={r}
                    fill="none"
                    stroke="var(--border-card)"
                    strokeWidth="1.25"
                    strokeDasharray={idx === 3 ? "3 3" : undefined}
                  />
                ))}

                <text x="105" y="12" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)" fontFamily="var(--font-mono)">00:00</text>
                <text x="198" y="108" textAnchor="end" fontSize="9.5" fill="var(--text-muted)" fontFamily="var(--font-mono)">06:00</text>
                <text x="105" y="204" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)" fontFamily="var(--font-mono)">12:00</text>
                <text x="12" y="108" textAnchor="start" fontSize="9.5" fill="var(--text-muted)" fontFamily="var(--font-mono)">18:00</text>

                <line
                  x1="105"
                  y1="105"
                  x2="174"
                  y2="52"
                  stroke="var(--accent-coral)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <circle cx="105" cy="105" r="4" fill="var(--accent-coral)" />

                {activity.slice(0, 10).map((item, idx) => {
                  const radii = [88, 68, 48, 28];
                  const r = radii[idx % radii.length];
                  const angle = ((idx * 37 + 18) * Math.PI) / 180;
                  const cx = 105 + r * Math.cos(angle);
                  const cy = 105 + r * Math.sin(angle);
                  const fill =
                    item.status === "open" || item.status === "down"
                      ? "var(--red-400)"
                      : item.status === "in_progress" || item.status === "ordered"
                        ? "var(--amber-400)"
                        : "var(--green-500)";
                  return (
                    <circle key={`${item.entity_type}-${item.id}`} cx={cx} cy={cy} r="4.5" fill={fill}>
                      <title>{`${item.code}: ${item.title}`}</title>
                    </circle>
                  );
                })}
              </svg>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {(analytics?.area_breakdown ?? []).map((area, idx) => (
                  <div key={area.plant_area} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: "var(--text-secondary)" }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: ringColors[idx % ringColors.length] }} />
                    <span>{area.plant_area.split(" ")[0]}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {activity.slice(0, 7).map((item) => (
                  <div
                    key={`${item.entity_type}-${item.id}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: "7px 10px",
                      borderRadius: 8,
                      background: "var(--bg-subtile)",
                      fontSize: 12.5,
                    }}
                  >
                    <div style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      <span className="gm-tag" style={{ marginRight: 6 }}>{item.code}</span>
                      <span style={{ fontWeight: 500 }}>{item.title}</span>
                    </div>
                    <span className="gm-tag" style={{ fontSize: 10.5 }}>{formatLabel(item.status)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Right: Waiting For You Action Queue */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.12 }}
          className="ks-card"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Waiting for you</h2>
            <span className="status-chip chip-warn">{waitingTotal} open</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {openWOs.slice(0, 2).map((wo) => (
              <div key={`wo-${wo.id}`} className="ks-subtile">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="gm-tag">{wo.wo_number}</span>
                  <span className="status-chip chip-warn">{formatLabel(wo.priority)}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{wo.title}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                  <button
                    className="gm-btn gm-btn-tonal gm-btn-sm"
                    onClick={() => setReviewItem({ kind: "wo", data: wo })}
                  >
                    Review
                  </button>
                  <button
                    className="gm-btn gm-btn-aurora gm-btn-sm"
                    onClick={() =>
                      api.completeWorkOrder(wo.id, {}).then(() => {
                        onToast(`${wo.wo_number} completed`);
                        onRefresh();
                      })
                    }
                  >
                    Complete
                  </button>
                </div>
              </div>
            ))}

            {activePermits.slice(0, 1).map((p) => (
              <div key={`ptw-${p.id}`} className="ks-subtile">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="gm-tag">{p.permit_number}</span>
                  <span className="status-chip chip-err">Active LOTO</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{p.permit_type} · {p.issued_to}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                  <button
                    className="gm-btn gm-btn-tonal gm-btn-sm"
                    onClick={() => setReviewItem({ kind: "permit", data: p })}
                  >
                    Review
                  </button>
                  <button
                    className="gm-btn gm-btn-aurora gm-btn-sm"
                    onClick={() =>
                      api.clearPermit(p.id).then(() => {
                        onToast(`${p.permit_number} cleared`);
                        onRefresh();
                      })
                    }
                  >
                    Approve Clear
                  </button>
                </div>
              </div>
            ))}

            {draftOrOrderedPOs.slice(0, 1).map((po) => (
              <div key={`po-${po.id}`} className="ks-subtile">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="gm-tag">{po.po_number}</span>
                  <span className="status-chip chip-info">{formatLabel(po.status)}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {po.quantity} units · ${po.total_cost.toLocaleString()}
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                  <button
                    className="gm-btn gm-btn-tonal gm-btn-sm"
                    onClick={() => setReviewItem({ kind: "po", data: po })}
                  >
                    Review
                  </button>
                  <button
                    className="gm-btn gm-btn-aurora gm-btn-sm"
                    onClick={() =>
                      api.receivePurchaseOrder(po.id).then(() => {
                        onToast(`${po.po_number} received into stock`);
                        onRefresh();
                      })
                    }
                  >
                    Receive
                  </button>
                </div>
              </div>
            ))}

            {waitingTotal === 0 && draftOrOrderedPOs.length === 0 && (
              <div className="ks-subtile" style={{ textAlign: "center", padding: "24px 14px", color: "var(--text-muted)", fontSize: 13 }}>
                All caught up — no pending approvals or open work orders.
              </div>
            )}
          </div>
        </motion.section>
      </div>

      {/* Row 3: Bottom Bento — 3 Equal-Width Columns */}
      <div className="ks-row-3">
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.14 }}
          className="ks-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>Sensor drift from target</h3>
            <span className="status-chip chip-ok">Now</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {(analytics?.telemetry ?? []).slice(0, 5).map((ch) => {
              const ratio = ch.critical_limit > 0 ? Math.min(100, Math.round((ch.current_value / ch.critical_limit) * 100)) : 50;
              const dotColor =
                ch.status === "critical"
                  ? "var(--red-400)"
                  : ch.status === "warning"
                    ? "var(--amber-400)"
                    : "var(--green-500)";
              return (
                <div key={`${ch.asset_id}-${ch.metric_name}`} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span style={{ fontWeight: 500 }}>{ch.tag_code} · {ch.metric_name}</span>
                    <span className="mono-nowrap">{ch.current_value} {ch.unit}</span>
                  </div>
                  <div style={{ position: "relative", height: 10, borderRadius: 999, background: "var(--bg-subtile)" }}>
                    <div
                      style={{
                        position: "absolute",
                        left: "35%",
                        width: "30%",
                        top: 0,
                        bottom: 0,
                        borderRadius: 999,
                        background: "rgba(16, 185, 129, 0.18)",
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        left: `calc(${Math.max(6, Math.min(94, ratio))}% - 5px)`,
                        top: 0,
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: dotColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.18 }}
          className="ks-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>Next PMs to fire</h3>
              <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 2 }}>
                Cycle proximity &amp; due countdown
              </div>
            </div>
            <span className="status-chip chip-info">Live</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {schedules.slice(0, 4).map((s, idx) => {
              const todayMs = new Date().setHours(0, 0, 0, 0);
              const dueMs = new Date(s.next_due_date).setHours(0, 0, 0, 0);
              const daysLeft = Math.round((dueMs - todayMs) / 86400000);
              const isOverdue = s.status === "overdue" || daysLeft < 0;
              const freq = Math.max(1, s.frequency_days || 30);
              const pct = isOverdue
                ? 100
                : Math.max(16, Math.min(96, Math.round(((freq - Math.max(0, daysLeft)) / freq) * 100)));

              const urgencyText = isOverdue
                ? `${Math.abs(daysLeft)}d overdue`
                : daysLeft === 0
                  ? "Due today"
                  : `In ${daysLeft}d`;

              const barColor = isOverdue
                ? "repeating-linear-gradient(135deg, #EF4444, #EF4444 4px, rgba(239,68,68,0.45) 4px, rgba(239,68,68,0.45) 8px)"
                : daysLeft <= 3
                  ? "linear-gradient(90deg, #F59E0B, #E84D28)"
                  : "linear-gradient(90deg, #10B981, #0EA5E9)";

              const dotColor = isOverdue ? "#EF4444" : daysLeft <= 3 ? "#E84D28" : "#0EA5E9";
              const assetTag = assets.find((a) => a.id === s.asset_id)?.tag_code ?? `#${s.asset_id}`;

              return (
                <div
                  key={s.id}
                  className="ks-subtile"
                  style={{ padding: "10px 12px", gap: 6, cursor: "pointer" }}
                  onClick={() => onNavigate("schedules")}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                      <span className="gm-tag" style={{ fontSize: 10, padding: "2px 6px" }}>
                        {s.maintenance_type}
                      </span>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: 12.5,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {s.title}
                      </span>
                    </div>
                    <span
                      className={`status-chip ${isOverdue ? "chip-err" : daysLeft <= 3 ? "chip-warn" : "chip-ok"}`}
                      style={{ fontSize: 10.5, padding: "2px 8px" }}
                    >
                      {urgencyText}
                    </span>
                  </div>

                  <div
                    style={{
                      position: "relative",
                      height: 7,
                      borderRadius: 999,
                      background: "var(--border-card)",
                      overflow: "hidden",
                    }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.55, delay: 0.08 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        height: "100%",
                        borderRadius: 999,
                        background: barColor,
                        position: "relative",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          right: 1,
                          top: "50%",
                          transform: "translateY(-50%)",
                          width: 5,
                          height: 5,
                          borderRadius: "50%",
                          background: "#FFFFFF",
                          boxShadow: `0 0 0 1.5px ${dotColor}`,
                        }}
                      />
                    </motion.div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}>
                    <span className="mono-nowrap">{assetTag} · {s.assigned_team}</span>
                    <span className="mono-nowrap">Every {freq}d</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.22 }}
          className="ks-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>Area downtime &amp; cost</h3>
            <span className="gm-tag">30 days</span>
          </div>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.025em", marginBottom: 12 }}>
            ${summary.total_maintenance_cost.toLocaleString()}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 110, paddingTop: 10 }}>
            {(analytics?.area_breakdown ?? []).map((area, idx) => {
              const maxCost = Math.max(1, ...(analytics?.area_breakdown ?? []).map((a) => a.maintenance_cost));
              const hPct = Math.max(18, Math.round((area.maintenance_cost / maxCost) * 100));
              return (
                <div key={area.plant_area} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: 36,
                      height: `${hPct}%`,
                      borderRadius: "6px 6px 2px 2px",
                      background: ringColors[idx % ringColors.length],
                    }}
                    title={`${area.plant_area}: $${area.maintenance_cost.toLocaleString()} · ${area.downtime_hours}h`}
                  />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}>
                    {area.plant_area.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* Inline Quick-Review Slide-Over Drawer */}
      <AnimatePresence>
        {reviewItem && (
          <>
            <motion.div
              className="th-notif-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setReviewItem(null)}
            />
            <motion.aside
              className="th-notif-panel"
              aria-label="Quick Review"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="th-notif-header" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                <span className="gm-tag">
                  {reviewItem.kind === "wo"
                    ? reviewItem.data.wo_number
                    : reviewItem.kind === "permit"
                      ? reviewItem.data.permit_number
                      : reviewItem.data.po_number}
                </span>
                <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={() => setReviewItem(null)}>
                  <X size={16} />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
                {reviewItem.kind === "wo" && (
                  <>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span className={chipClass(reviewItem.data.priority)}>{formatLabel(reviewItem.data.priority)}</span>
                      <span className={chipClass(reviewItem.data.status)}>{formatLabel(reviewItem.data.status)}</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{reviewItem.data.title}</h3>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      {assetLabel(reviewItem.data.asset_id)}
                    </div>
                    <div className="ks-subtile">
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Assigned To</span>
                        <span className="ag-kv-val">{reviewItem.data.assigned_to}</span>
                      </div>
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Est. Hours / Cost</span>
                        <span className="ag-kv-val mono-nowrap">
                          {reviewItem.data.estimated_hours}h · ${reviewItem.data.estimated_cost_usd.toLocaleString()}
                        </span>
                      </div>
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Due Date</span>
                        <span className="ag-kv-val mono-nowrap">{reviewItem.data.due_date || "Not set"}</span>
                      </div>
                    </div>
                    {reviewItem.data.description && (
                      <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                        {reviewItem.data.description}
                      </div>
                    )}
                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8, paddingTop: 14 }}>
                      <button
                        className="gm-btn gm-btn-aurora"
                        onClick={() =>
                          api.completeWorkOrder(reviewItem.data.id, {}).then(() => {
                            onToast(`${reviewItem.data.wo_number} completed`);
                            setReviewItem(null);
                            onRefresh();
                          })
                        }
                      >
                        <CheckCircle2 size={15} /> Complete WO
                      </button>
                      <button
                        className="gm-btn gm-btn-tonal"
                        onClick={() => {
                          setReviewItem(null);
                          onNavigate("work_orders");
                        }}
                      >
                        <span>Open Full Module</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </>
                )}

                {reviewItem.kind === "permit" && (
                  <>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span className="gm-tag">{reviewItem.data.permit_type}</span>
                      <span className={chipClass(reviewItem.data.status)}>{formatLabel(reviewItem.data.status)}</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                      {assetLabel(reviewItem.data.asset_id)}
                    </h3>
                    {reviewItem.data.hazard_summary && (
                      <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                        {reviewItem.data.hazard_summary}
                      </div>
                    )}
                    <div className="ks-subtile">
                      <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>
                        <Lock size={11} /> ISOLATION POINTS
                      </div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 12.5 }}>
                        {reviewItem.data.isolation_points || "Standard isolation"}
                      </div>
                    </div>
                    <div className="ks-subtile">
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Issued To</span>
                        <span className="ag-kv-val">{reviewItem.data.issued_to}</span>
                      </div>
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Approved By</span>
                        <span className="ag-kv-val">{reviewItem.data.approved_by}</span>
                      </div>
                    </div>
                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8, paddingTop: 14 }}>
                      <button
                        className="gm-btn gm-btn-aurora"
                        onClick={() =>
                          api.clearPermit(reviewItem.data.id).then(() => {
                            onToast(`${reviewItem.data.permit_number} cleared`);
                            setReviewItem(null);
                            onRefresh();
                          })
                        }
                      >
                        <ShieldCheck size={15} /> Approve Clear
                      </button>
                      <button
                        className="gm-btn gm-btn-tonal"
                        onClick={() => {
                          setReviewItem(null);
                          onNavigate("permits");
                        }}
                      >
                        <span>Open Full Module</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </>
                )}

                {reviewItem.kind === "po" && (
                  <>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span className={chipClass(reviewItem.data.status)}>{formatLabel(reviewItem.data.status)}</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                      {partLabel(reviewItem.data.part_id)}
                    </h3>
                    <div className="ks-subtile">
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Quantity</span>
                        <span className="ag-kv-val mono-nowrap">{reviewItem.data.quantity} units</span>
                      </div>
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Unit Cost</span>
                        <span className="ag-kv-val mono-nowrap">${reviewItem.data.unit_cost.toFixed(2)}</span>
                      </div>
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Total Cost</span>
                        <span className="ag-kv-val mono-nowrap">${reviewItem.data.total_cost.toLocaleString()}</span>
                      </div>
                      <div className="ag-kv-row">
                        <span className="ag-kv-label">Expected Date</span>
                        <span className="ag-kv-val mono-nowrap">{reviewItem.data.expected_date || "TBD"}</span>
                      </div>
                    </div>
                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8, paddingTop: 14 }}>
                      <button
                        className="gm-btn gm-btn-aurora"
                        onClick={() =>
                          api.receivePurchaseOrder(reviewItem.data.id).then(() => {
                            onToast(`${reviewItem.data.po_number} received into stock`);
                            setReviewItem(null);
                            onRefresh();
                          })
                        }
                      >
                        <PackageCheck size={15} /> Receive Stock
                      </button>
                      <button
                        className="gm-btn gm-btn-tonal"
                        onClick={() => {
                          setReviewItem(null);
                          onNavigate("purchase_orders");
                        }}
                      >
                        <span>Open Full Module</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
