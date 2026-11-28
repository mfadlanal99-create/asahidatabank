import { useState } from "react";
import { PackageCheck, Send, Trash2 } from "lucide-react";
import { api } from "../api";
import type { PurchaseOrder, SparePart, Vendor } from "../types";
import { chipClass, formatLabel } from "../utils";

interface PurchaseOrdersViewProps {
  purchaseOrders: PurchaseOrder[];
  vendors: Vendor[];
  parts: SparePart[];
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function PurchaseOrdersView({
  purchaseOrders,
  vendors,
  parts,
  onRefresh,
  onToast,
}: PurchaseOrdersViewProps) {
  const [statusFilter, setStatusFilter] = useState("All");

  const vendorName = (id: number) =>
    vendors.find((v) => v.id === id)?.name ?? `Vendor #${id}`;
  const partLabel = (id: number) => {
    const p = parts.find((x) => x.id === id);
    return p ? `${p.part_number} — ${p.name}` : `Part #${id}`;
  };

  const filtered =
    statusFilter === "All"
      ? purchaseOrders
      : purchaseOrders.filter((po) => po.status === statusFilter);

  const stageIdx = (status: string) =>
    status === "received" ? 2 : status === "ordered" ? 1 : 0;

  const handleMarkOrdered = async (po: PurchaseOrder) => {
    await api.updatePurchaseOrder(po.id, { status: "ordered" });
    onToast(`${po.po_number} marked as ordered`);
    onRefresh();
  };

  const handleReceive = async (po: PurchaseOrder) => {
    try {
      await api.receivePurchaseOrder(po.id);
      onToast(`${po.po_number} received — +${po.quantity} added to MRO stock`);
      onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to receive stock");
    }
  };

  return (
    <>
      <div className="gm-toolbar">
        <div className="gm-chips">
          {["All", "draft", "ordered", "received"].map((st) => (
            <button
              key={st}
              className={`gm-chip ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === "All" ? `All POs (${purchaseOrders.length})` : formatLabel(st)}
            </button>
          ))}
        </div>
      </div>

      <div className="ks-cards-2col">
        {filtered.map((po) => {
          const vName = vendorName(po.vendor_id);
          const cur = stageIdx(po.status);
          return (
            <div key={po.id} className="ks-item-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="gm-tag">{po.po_number}</span>
                <span className={chipClass(po.status)}>{formatLabel(po.status)}</span>
              </div>

              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{partLabel(po.part_id)}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                  <div className="ks-avatar-circle" style={{ width: 26, height: 26, fontSize: 10 }}>
                    {initials(vName)}
                  </div>
                  <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{vName}</span>
                </div>
              </div>

              {/* 3-Stage Visual Stepper */}
              <div className="ks-step-track">
                {["Draft", "Ordered", "Received"].map((label, idx) => {
                  const cls = idx < cur ? "done" : idx === cur ? (cur === 2 ? "done" : "current") : "";
                  return (
                    <div key={label} className="ks-step-node">
                      <div className={`ks-step-bar ${cls}`} />
                      <span className={`ks-step-label ${idx <= cur ? "active" : ""}`}>{label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Order Breakdown */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid var(--border-subtle)" }}>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Order Breakdown</div>
                  <div className="mono-nowrap" style={{ fontSize: 12.5, fontWeight: 500 }}>
                    {po.quantity} × ${po.unit_cost.toFixed(2)}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Total · ETA {po.expected_date || "TBD"}</div>
                  <div className="mono-nowrap" style={{ fontSize: 15, fontWeight: 600 }}>
                    ${po.total_cost.toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: "auto" }}>
                <div style={{ display: "flex", gap: 6 }}>
                  {po.status === "draft" && (
                    <button className="gm-btn gm-btn-tonal gm-btn-sm" onClick={() => handleMarkOrdered(po)}>
                      <Send size={13} /> Mark Ordered
                    </button>
                  )}
                  {po.status !== "received" && (
                    <button className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => handleReceive(po)}>
                      <PackageCheck size={13} /> Receive Stock
                    </button>
                  )}
                </div>
                <button
                  className="gm-btn gm-btn-err gm-btn-sm"
                  onClick={() =>
                    api.deletePurchaseOrder(po.id).then(() => {
                      onToast(`${po.po_number} deleted`);
                      onRefresh();
                    })
                  }
                  title="Delete PO"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
