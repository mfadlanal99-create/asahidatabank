import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Download, MapPin, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { api } from "../api";
import type { Asset, SparePart, Vendor } from "../types";

interface PartsViewProps {
  parts: SparePart[];
  assets: Asset[];
  vendors: Vendor[];
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

export function PartsView({ parts, assets, vendors, onRefresh, onToast }: PartsViewProps) {
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filtered = onlyLowStock
    ? parts.filter((p) => p.quantity_on_hand <= p.reorder_point)
    : parts;

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((p) => p.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const activePart = filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  const assetCode = (id: number | null) => {
    if (!id) return "General MRO";
    return assets.find((a) => a.id === id)?.tag_code ?? `Asset #${id}`;
  };

  const vendorName = (id: number | null) => {
    if (!id) return "—";
    return vendors.find((v) => v.id === id)?.name ?? `Vendor #${id}`;
  };

  const handleAdjust = async (part: SparePart, delta: number) => {
    try {
      await api.adjustPartStock(part.id, {
        delta,
        reason: delta > 0 ? "Quick stock restock" : "Quick stock issue",
      });
      onToast(`${part.part_number}: ${delta > 0 ? "+1" : "-1"} ${part.unit}`);
      onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Stock adjustment failed");
    }
  };

  const handleReorder = async (part: SparePart) => {
    const vendorId = part.vendor_id ?? vendors[0]?.id;
    if (!vendorId) {
      onToast("No vendor available to create PO");
      return;
    }
    const qty = Math.max(part.reorder_point * 2, 5);
    const poNum = `PO-2026-${Math.floor(100 + Math.random() * 900)}`;
    try {
      await api.createPurchaseOrder({
        po_number: poNum,
        vendor_id: vendorId,
        part_id: part.id,
        quantity: qty,
        unit_cost: part.unit_cost_usd,
        status: "ordered",
        notes: `Auto-reorder for low stock ${part.part_number}`,
      });
      onToast(`PO ${poNum} created for ${qty} ${part.unit} of ${part.part_number}`);
      onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to create PO");
    }
  };

  const lowCount = parts.filter((p) => p.quantity_on_hand <= p.reorder_point).length;

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          <button
            className={`gm-chip ${!onlyLowStock ? "active" : ""}`}
            onClick={() => setOnlyLowStock(false)}
          >
            All Parts ({parts.length})
          </button>
          <button
            className={`gm-chip ${onlyLowStock ? "active" : ""}`}
            onClick={() => setOnlyLowStock(true)}
          >
            <AlertTriangle size={12} style={{ verticalAlign: "middle", marginRight: 5 }} />
            Low Stock ({lowCount})
          </button>
        </div>
        <a className="gm-btn gm-btn-tonal gm-btn-sm" href="/api/export/parts" download>
          <Download size={13} /> Export CSV
        </a>
      </div>

      <div className="ag-split-view">
        <div className="ks-cards-2col">
          {filtered.map((p) => {
            const isLow = p.quantity_on_hand <= p.reorder_point;
            const maxScale = Math.max(p.reorder_point * 2.5, p.quantity_on_hand, 4);
            const pct = Math.min(100, Math.round((p.quantity_on_hand / maxScale) * 100));
            const markerPct = Math.min(92, Math.round((p.reorder_point / maxScale) * 100));

            return (
              <div
                key={p.id}
                className={`ks-item-card clickable ${activePart?.id === p.id ? "selected" : ""}`}
                onClick={() => setSelectedId(p.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="gm-tag">{p.part_number}</span>
                  <span className={`status-chip ${isLow ? "chip-err" : "chip-ok"}`}>
                    {isLow ? "Low Stock" : "In Stock"}
                  </span>
                </div>

                <div>
                  <div style={{ fontWeight: 600, fontSize: 14.5 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                    <MapPin size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />
                    {p.warehouse_location} · {assetCode(p.asset_id)}
                  </div>
                </div>

                {/* Multi-zone Animated Stock Level Gauge */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span className="mono-nowrap" style={{ fontWeight: 600 }}>
                      {p.quantity_on_hand} {p.unit}
                    </span>
                    <span className="mono-nowrap" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      Min {p.reorder_point}
                    </span>
                  </div>
                  <div className="ks-stock-gauge">
                    <motion.div
                      className="ks-stock-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      style={{ background: isLow ? "var(--red-400)" : "var(--green-500)" }}
                    />
                    <span className="ks-stock-marker" style={{ left: `${markerPct}%` }} title={`Reorder point: ${p.reorder_point}`} />
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                  <span className="mono-nowrap" style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    ${p.unit_cost_usd.toFixed(2)}/{p.unit}
                  </span>
                  <div style={{ display: "flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    {isLow && (
                      <button
                        className="gm-btn gm-btn-tonal gm-btn-sm"
                        style={{ color: "#E84D28" }}
                        onClick={() => handleReorder(p)}
                        title="Create Purchase Order now"
                      >
                        <ShoppingCart size={12} /> Reorder Now
                      </button>
                    )}
                    <button
                      className="gm-btn gm-btn-tonal gm-btn-sm"
                      disabled={p.quantity_on_hand <= 0}
                      onClick={() => handleAdjust(p, -1)}
                      title="Issue 1"
                    >
                      <Minus size={12} /> 1
                    </button>
                    <button
                      className="gm-btn gm-btn-aurora gm-btn-sm"
                      onClick={() => handleAdjust(p, 1)}
                      title="Restock 1"
                    >
                      <Plus size={12} /> 1
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activePart && (
            <motion.aside
              key={activePart.id}
              className="ag-inspector"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.18 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="gm-tag">{activePart.part_number}</span>
                <span
                  className={`status-chip ${
                    activePart.quantity_on_hand <= activePart.reorder_point ? "chip-err" : "chip-ok"
                  }`}
                >
                  {activePart.quantity_on_hand <= activePart.reorder_point ? "Low Stock" : "In Stock"}
                </span>
              </div>

              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{activePart.name}</h3>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                  {activePart.category} — {assetCode(activePart.asset_id)}
                </div>
              </div>

              <div className="ag-inspector-section">
                <div className="ag-kv-row">
                  <span className="ag-kv-label">On Hand</span>
                  <span className="ag-kv-val mono-nowrap">
                    {activePart.quantity_on_hand} {activePart.unit}
                  </span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Reorder Point</span>
                  <span className="ag-kv-val mono-nowrap">
                    {activePart.reorder_point} {activePart.unit}
                  </span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Bin Location</span>
                  <span className="ag-kv-val">{activePart.warehouse_location}</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Unit Cost</span>
                  <span className="ag-kv-val mono-nowrap">
                    ${activePart.unit_cost_usd.toFixed(2)}
                  </span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Lead Time</span>
                  <span className="ag-kv-val">{activePart.lead_time_days} days</span>
                </div>
                <div className="ag-kv-row">
                  <span className="ag-kv-label">Vendor</span>
                  <span className="ag-kv-val">{vendorName(activePart.vendor_id)}</span>
                </div>
              </div>

              <div className="ag-inspector-section" style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                {activePart.quantity_on_hand <= activePart.reorder_point && (
                  <button
                    className="gm-btn gm-btn-aurora gm-btn-sm"
                    onClick={() => handleReorder(activePart)}
                  >
                    <ShoppingCart size={13} /> Reorder Now
                  </button>
                )}
                <button
                  className="gm-btn gm-btn-tonal gm-btn-sm"
                  disabled={activePart.quantity_on_hand <= 0}
                  onClick={() => handleAdjust(activePart, -1)}
                >
                  <Minus size={13} /> Issue 1
                </button>
                <button
                  className="gm-btn gm-btn-aurora gm-btn-sm"
                  onClick={() => handleAdjust(activePart, 1)}
                >
                  <Plus size={13} /> Restock 1
                </button>
                <button
                  className="gm-btn gm-btn-err gm-btn-sm"
                  style={{ marginLeft: "auto" }}
                  onClick={() =>
                    api.deletePart(activePart.id).then(() => {
                      onToast("Part removed");
                      onRefresh();
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
