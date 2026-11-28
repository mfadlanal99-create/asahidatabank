import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Cpu, Download, Flame, Gauge, Printer, QrCode, Trash2, Zap } from "lucide-react";
import { api } from "../api";
import type {
  Asset,
  BreakdownLog,
  DocumentItem,
  MaintenanceSchedule,
  WorkOrder,
} from "../types";
import { chipClass, formatLabel } from "../utils";

function QrMatrixSvg({ value }: { value: string }) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const cells: { x: number; y: number }[] = [];
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        const on =
          lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        if (on) cells.push({ x: c, y: r });
      } else {
        const bit = ((hash ^ (r * 31 + c * 17)) >>> ((r + c) % 16)) & 1;
        if (bit === 1) cells.push({ x: c, y: r });
      }
    }
  }

  return (
    <svg width="112" height="112" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#ffffff" />
      {cells.map((cell, i) => (
        <rect key={i} x={cell.x} y={cell.y} width={1} height={1} fill="#111827" />
      ))}
    </svg>
  );
}

function CategoryIcon({ category }: { category: string }) {
  const c = category.toLowerCase();
  if (c.includes("furnace") || c.includes("thermal")) return <Flame size={16} color="#E84D28" />;
  if (c.includes("power") || c.includes("gen")) return <Zap size={16} color="#F59E0B" />;
  if (c.includes("pump") || c.includes("comp")) return <Gauge size={16} color="#0EA5E9" />;
  return <Cpu size={16} color="#6366F1" />;
}

function mapAssetToSimId(asset: Asset): string {
  const hay = `${asset.name} ${asset.category}`.toLowerCase();
  if (hay.includes("pump")) return "pump";
  if (hay.includes("compressor")) return "compressor";
  if (hay.includes("blower") || hay.includes("vfd")) return "vfd-drive";
  if (hay.includes("furnace") || hay.includes("thermal")) return "ir-thermometer";
  if (hay.includes("cutting") || hay.includes("cnc")) return "alignment";
  if (hay.includes("crusher") || hay.includes("bearing")) return "bearing";
  return "pump";
}

interface AssetsViewProps {
  assets: Asset[];
  documents: DocumentItem[];
  schedules: MaintenanceSchedule[];
  breakdowns: BreakdownLog[];
  workOrders: WorkOrder[];
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

export function AssetsView({
  assets,
  documents,
  schedules,
  breakdowns,
  workOrders,
  onRefresh,
  onToast,
}: AssetsViewProps) {
  const [areaFilter, setAreaFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const areas = ["All", ...Array.from(new Set(assets.map((a) => a.plant_area)))];

  const filtered = assets.filter((a) => {
    if (areaFilter !== "All" && a.plant_area !== areaFilter) return false;
    if (statusFilter !== "All" && a.status.toLowerCase() !== statusFilter.toLowerCase())
      return false;
    return true;
  });

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((a) => a.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const activeAsset = filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null;

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {areas.map((area) => (
            <button
              key={area}
              className={`gm-chip ${areaFilter === area ? "active" : ""}`}
              onClick={() => setAreaFilter(area)}
            >
              {area}
            </button>
          ))}
        </div>
        <div className="gm-chips">
          <select
            className="gm-select"
            style={{ width: "auto" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Status</option>
            <option value="operational">Operational</option>
            <option value="maintenance">Maintenance</option>
            <option value="down">Down</option>
            <option value="standby">Standby</option>
          </select>
          <a className="gm-btn gm-btn-tonal gm-btn-sm" href="/api/export/assets" download>
            <Download size={13} /> Export CSV
          </a>
        </div>
      </div>

      <div className="ag-split-view">
        <div className="ks-cards-2col">
          {filtered.map((a) => (
            <div
              key={a.id}
              className={`ks-item-card clickable ${activeAsset?.id === a.id ? "selected" : ""}`}
              onClick={() => setSelectedId(a.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div className="ks-avatar-circle" style={{ borderRadius: 10 }}>
                    <CategoryIcon category={a.category} />
                  </div>
                  <span className="gm-tag">{a.tag_code}</span>
                </div>
                <span className={chipClass(a.status)}>{formatLabel(a.status)}</span>
              </div>

              <div>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{a.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                  {a.production_line} · {a.manufacturer || a.category}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                <span className="gm-tag">{a.plant_area}</span>
                <span className={chipClass(a.criticality)}>{formatLabel(a.criticality)}</span>
              </div>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeAsset && (
            <motion.aside
              key={activeAsset.id}
              className="ag-inspector"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.18 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="gm-tag">{activeAsset.tag_code}</span>
                <span className={chipClass(activeAsset.status)}>{formatLabel(activeAsset.status)}</span>
              </div>

              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{activeAsset.name}</h3>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                  {activeAsset.plant_area} — {activeAsset.production_line}
                </div>
              </div>

              {/* 2x2 Linked Telemetry / Counts Grid */}
              <div className="ks-2x2-counts">
                <div className="ks-count-tile">
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Work Orders</span>
                  <span style={{ fontSize: 18, fontWeight: 600 }}>
                    {workOrders.filter((w) => w.asset_id === activeAsset.id).length}
                  </span>
                </div>
                <div className="ks-count-tile">
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>PM Schedules</span>
                  <span style={{ fontSize: 18, fontWeight: 600 }}>
                    {schedules.filter((s) => s.asset_id === activeAsset.id).length}
                  </span>
                </div>
                <div className="ks-count-tile">
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Documents</span>
                  <span style={{ fontSize: 18, fontWeight: 600 }}>
                    {documents.filter((d) => d.asset_id === activeAsset.id).length}
                  </span>
                </div>
                <div className="ks-count-tile">
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Breakdowns</span>
                  <span style={{ fontSize: 18, fontWeight: 600 }}>
                    {breakdowns.filter((b) => b.asset_id === activeAsset.id).length}
                  </span>
                </div>
              </div>

              <div className="ag-inspector-section">
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Category</span>
                  <span className="ag-kv-val">{activeAsset.category}</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Manufacturer</span>
                  <span className="ag-kv-val">{activeAsset.manufacturer || "—"} {activeAsset.model_number}</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Serial #</span>
                  <span className="ag-kv-val mono-nowrap" style={{ fontSize: 12 }}>
                    {activeAsset.serial_number || "—"}
                  </span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Criticality</span>
                  <span className={chipClass(activeAsset.criticality)}>{formatLabel(activeAsset.criticality)}</span>
                </div>
                {activeAsset.specs && (
                  <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4, lineHeight: 1.5 }}>
                    {activeAsset.specs}
                  </div>
                )}
              </div>

              <div className="ag-inspector-section">
                <div className="gm-qr-box">
                  <QrMatrixSvg value={`ASAHIMAS:${activeAsset.tag_code}:${activeAsset.id}`} />
                  <div className="mono-nowrap" style={{ fontSize: 12 }}>
                    <QrCode size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                    {activeAsset.tag_code}
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 4 }}>
                  <button className="gm-btn gm-btn-tonal gm-btn-sm" onClick={() => window.print()}>
                    <Printer size={13} /> Print Tag
                  </button>
                  <button
                    className="gm-btn gm-btn-err gm-btn-sm"
                    onClick={() =>
                      api.deleteAsset(activeAsset.id).then(() => {
                        onToast("Equipment deleted");
                        onRefresh();
                      })
                    }
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
