import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Phone, ShieldCheck, Star, Trash2 } from "lucide-react";
import { api } from "../api";
import type { Vendor } from "../types";
import { chipClass, formatLabel } from "../utils";

interface VendorsViewProps {
  vendors: Vendor[];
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

export function VendorsView({ vendors, onRefresh, onToast }: VendorsViewProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (vendors.length > 0 && !vendors.some((v) => v.id === selectedId)) {
      setSelectedId(vendors[0].id);
    }
  }, [vendors, selectedId]);

  const activeVendor = vendors.find((v) => v.id === selectedId) ?? vendors[0] ?? null;

  return (
    <div className="ag-split-view">
      <div className="ks-cards-2col">
        {vendors.map((v) => (
          <div
            key={v.id}
            className={`ks-item-card clickable ${activeVendor?.id === v.id ? "selected" : ""}`}
            onClick={() => setSelectedId(v.id)}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="ks-avatar-circle" style={{ background: "var(--accent-coral-soft)", color: "#E84D28" }}>
                  {initials(v.name)}
                </div>
                <span className="gm-tag">{v.vendor_code}</span>
              </div>
              <span className={chipClass(v.contract_status)}>{formatLabel(v.contract_status)}</span>
            </div>

            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{v.name}</div>
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>
                {v.category} · {v.specialty || "General Industrial"}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 6 }}>
              <span className="status-chip chip-info">
                <ShieldCheck size={12} /> SLA {v.sla_response_hours}h
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={13}
                    fill={star <= Math.round(v.rating) ? "#F59E0B" : "transparent"}
                    color={star <= Math.round(v.rating) ? "#F59E0B" : "var(--text-muted)"}
                  />
                ))}
                <span className="mono-nowrap" style={{ fontSize: 11.5, marginLeft: 4, color: "var(--text-secondary)" }}>
                  {v.rating.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeVendor && (
          <motion.aside
            key={activeVendor.id}
            className="ag-inspector"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.18 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="gm-tag">{activeVendor.vendor_code}</span>
              <span className={chipClass(activeVendor.contract_status)}>
                {formatLabel(activeVendor.contract_status)}
              </span>
            </div>

            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{activeVendor.name}</h3>
              <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                {activeVendor.category} — {activeVendor.specialty || "Industrial Partner"}
              </div>
            </div>

            <div className="ks-2x2-counts">
              <div className="ks-count-tile">
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>SLA Response</span>
                <span className="mono-nowrap" style={{ fontSize: 17, fontWeight: 600 }}>
                  {activeVendor.sla_response_hours}h
                </span>
              </div>
              <div className="ks-count-tile">
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Rating</span>
                <span className="mono-nowrap" style={{ fontSize: 17, fontWeight: 600 }}>
                  {activeVendor.rating.toFixed(1)} / 5.0
                </span>
              </div>
            </div>

            <div className="ag-inspector-section">
              <div className="ag-kv-row">
                <span className="ag-kv-label">Primary Contact</span>
                <span className="ag-kv-val">{activeVendor.contact_person || "—"}</span>
              </div>
              <div className="ag-kv-row">
                <span className="ag-kv-label">Email</span>
                <span className="ag-kv-val" style={{ fontSize: 12.5 }}>
                  <Mail size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />
                  {activeVendor.email || "—"}
                </span>
              </div>
              <div className="ag-kv-row">
                <span className="ag-kv-label">Phone</span>
                <span className="ag-kv-val mono-nowrap" style={{ fontSize: 12 }}>
                  <Phone size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />
                  {activeVendor.phone || "—"}
                </span>
              </div>
              <div className="ag-kv-row">
                <span className="ag-kv-label">Contract Expiry</span>
                <span className="ag-kv-val mono-nowrap" style={{ fontSize: 12 }}>
                  {activeVendor.contract_expiry || "Evergreen"}
                </span>
              </div>
            </div>

            <div className="ag-inspector-section" style={{ flexDirection: "row", justifyContent: "flex-end" }}>
              <button
                className="gm-btn gm-btn-err gm-btn-sm"
                onClick={() =>
                  api.deleteVendor(activeVendor.id).then(() => {
                    onToast("Vendor removed");
                    onRefresh();
                  })
                }
              >
                <Trash2 size={13} /> Delete Partner
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
