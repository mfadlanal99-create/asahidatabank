import { FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../api";
import type { Asset, SparePart, Vendor, WorkOrder } from "../types";
import type { Tab } from "../utils";

interface CreateModalProps {
  open: boolean;
  tab: Tab;
  label: string;
  assets: Asset[];
  vendors: Vendor[];
  parts: SparePart[];
  workOrders: WorkOrder[];
  onClose: () => void;
  onCreated: (msg: string) => void;
}

export function CreateModal({
  open,
  tab,
  label,
  assets,
  vendors,
  parts,
  workOrders,
  onClose,
  onCreated,
}: CreateModalProps) {
  const handleCreateWorkOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createWorkOrder({
      wo_number: String(fd.get("wo_number")),
      title: String(fd.get("title")),
      work_type: String(fd.get("work_type")),
      priority: String(fd.get("priority")),
      status: "open",
      asset_id: Number(fd.get("asset_id")),
      vendor_id: fd.get("vendor_id") ? Number(fd.get("vendor_id")) : null,
      assigned_to: String(fd.get("assigned_to") || "Mechanical Team"),
      due_date: fd.get("due_date") ? String(fd.get("due_date")) : null,
      estimated_hours: Number(fd.get("estimated_hours") || 2),
      estimated_cost_usd: Number(fd.get("estimated_cost_usd") || 0),
      description: String(fd.get("description") || ""),
    });
    onCreated("Work order created");
  };

  const handleCreateAsset = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createAsset({
      tag_code: String(fd.get("tag_code")),
      name: String(fd.get("name")),
      plant_area: String(fd.get("plant_area")),
      production_line: String(fd.get("production_line")),
      category: String(fd.get("category")),
      manufacturer: String(fd.get("manufacturer") || ""),
      criticality: String(fd.get("criticality")),
      status: String(fd.get("status")),
      specs: String(fd.get("specs") || ""),
    });
    onCreated("Equipment registered");
  };

  const handleCreatePart = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createPart({
      part_number: String(fd.get("part_number")),
      name: String(fd.get("name")),
      category: String(fd.get("category")),
      asset_id: fd.get("asset_id") ? Number(fd.get("asset_id")) : null,
      vendor_id: fd.get("vendor_id") ? Number(fd.get("vendor_id")) : null,
      warehouse_location: String(fd.get("warehouse_location") || "Main Warehouse A"),
      quantity_on_hand: Number(fd.get("quantity_on_hand") || 0),
      reorder_point: Number(fd.get("reorder_point") || 2),
      unit: String(fd.get("unit") || "pcs"),
      unit_cost_usd: Number(fd.get("unit_cost_usd") || 0),
    });
    onCreated("Spare part added to MRO inventory");
  };

  const handleCreateVendor = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createVendor({
      vendor_code: String(fd.get("vendor_code")),
      name: String(fd.get("name")),
      category: String(fd.get("category")),
      specialty: String(fd.get("specialty") || ""),
      contact_person: String(fd.get("contact_person") || ""),
      email: String(fd.get("email") || ""),
      phone: String(fd.get("phone") || ""),
      contract_status: String(fd.get("contract_status") || "active"),
      sla_response_hours: Number(fd.get("sla_response_hours") || 24),
      rating: Number(fd.get("rating") || 4.5),
      contract_expiry: fd.get("contract_expiry") ? String(fd.get("contract_expiry")) : null,
    });
    onCreated("Vendor added to CRM");
  };

  const handleCreatePurchaseOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createPurchaseOrder({
      po_number: String(fd.get("po_number")),
      vendor_id: Number(fd.get("vendor_id")),
      part_id: Number(fd.get("part_id")),
      quantity: Number(fd.get("quantity") || 1),
      unit_cost: Number(fd.get("unit_cost") || 0),
      status: String(fd.get("status") || "draft"),
      expected_date: fd.get("expected_date") ? String(fd.get("expected_date")) : null,
      notes: String(fd.get("notes") || ""),
    });
    onCreated("Purchase order created");
  };

  const handleUploadDocument = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!fd.get("asset_id")) fd.delete("asset_id");
    await api.uploadDocument(fd);
    onCreated("File saved to Document Vault");
  };

  const handleCreateSchedule = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createSchedule({
      title: String(fd.get("title")),
      maintenance_type: String(fd.get("maintenance_type")),
      frequency_days: Number(fd.get("frequency_days")),
      asset_id: Number(fd.get("asset_id")),
      assigned_team: String(fd.get("assigned_team")),
      priority: String(fd.get("priority")),
      next_due_date: String(fd.get("next_due_date")),
      checklist: String(fd.get("checklist") || ""),
    });
    onCreated("Maintenance schedule added");
  };

  const handleCreateBreakdown = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createBreakdown({
      incident_code: String(fd.get("incident_code")),
      asset_id: Number(fd.get("asset_id")),
      title: String(fd.get("title")),
      severity: String(fd.get("severity")),
      status: String(fd.get("status")),
      occurred_at: new Date().toISOString(),
      downtime_hours: Number(fd.get("downtime_hours") || 0),
      symptoms: String(fd.get("symptoms") || ""),
      root_cause: String(fd.get("root_cause") || ""),
      corrective_action: String(fd.get("corrective_action") || ""),
      parts_replaced: String(fd.get("parts_replaced") || ""),
      reported_by: String(fd.get("reported_by") || "Maintenance Team"),
    });
    onCreated("Breakdown incident logged");
  };

  const handleCreatePermit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createPermit({
      permit_number: String(fd.get("permit_number")),
      permit_type: String(fd.get("permit_type")),
      asset_id: Number(fd.get("asset_id")),
      work_order_id: fd.get("work_order_id") ? Number(fd.get("work_order_id")) : null,
      hazard_summary: String(fd.get("hazard_summary") || ""),
      isolation_points: String(fd.get("isolation_points") || ""),
      issued_to: String(fd.get("issued_to") || ""),
      approved_by: String(fd.get("approved_by") || "HSE Officer"),
      status: "active",
    });
    onCreated("Safety permit / LOTO issued");
  };

  const handleCreateHandover = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api.createHandover({
      shift_code: String(fd.get("shift_code")),
      plant_area: String(fd.get("plant_area")),
      outgoing_lead: String(fd.get("outgoing_lead")),
      incoming_lead: String(fd.get("incoming_lead") || ""),
      summary: String(fd.get("summary")),
      critical_alerts: String(fd.get("critical_alerts") || ""),
      standby_equipment: String(fd.get("standby_equipment") || ""),
      status: "pending_ack",
    });
    onCreated("Shift handover logged");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="gm-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="gm-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ margin: "0 0 18px", fontWeight: 600 }}>
              {label}
            </h2>

            {tab === "work_orders" && (
              <form onSubmit={handleCreateWorkOrder}>
                <div className="form-grid">
                  <div className="field">
                    <label>WO Number *</label>
                    <input name="wo_number" className="gm-input" placeholder="WO-2026-0109" required />
                  </div>
                  <div className="field">
                    <label>Title *</label>
                    <input name="title" className="gm-input" required />
                  </div>
                  <div className="field">
                    <label>Equipment *</label>
                    <select name="asset_id" className="gm-select" defaultValue="" required>
                      <option value="">Select equipment...</option>
                      {assets.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.tag_code} — {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
              <div className="field">
                <label>Contractor / Vendor</label>
                <select name="vendor_id" className="gm-select" defaultValue="">
                  <option value="">Internal Maintenance Team</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vendor_code} — {v.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Work Type</label>
                <select name="work_type" className="gm-select" defaultValue="corrective">
                  <option value="corrective">Corrective</option>
                  <option value="preventive">Preventive</option>
                  <option value="inspection">Inspection</option>
                  <option value="upgrade">Upgrade</option>
                </select>
              </div>
              <div className="field">
                <label>Priority</label>
                <select name="priority" className="gm-select" defaultValue="high">
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="field">
                <label>Assigned Technician / Team</label>
                <input name="assigned_to" className="gm-input" defaultValue="Mechanical Team" />
              </div>
              <div className="field">
                <label>Due Date</label>
                <input name="due_date" type="date" className="gm-input" />
              </div>
              <div className="field">
                <label>Est. Hours</label>
                <input name="estimated_hours" type="number" step="0.5" defaultValue={4} className="gm-input" />
              </div>
              <div className="field">
                <label>Est. Cost (USD)</label>
                <input name="estimated_cost_usd" type="number" step="10" defaultValue={250} className="gm-input" />
              </div>
            </div>
            <div className="field" style={{ marginBottom: 16 }}>
              <label>Scope / Description</label>
              <textarea name="description" className="gm-textarea" rows={2} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Create Work Order</button>
            </div>
          </form>
        )}

        {tab === "assets" && (
          <form onSubmit={handleCreateAsset}>
            <div className="form-grid">
              <div className="field"><label>Tag Code *</label><input name="tag_code" className="gm-input" placeholder="ASH-FUR-102" required /></div>
              <div className="field"><label>Equipment Name *</label><input name="name" className="gm-input" required /></div>
              <div className="field"><label>Plant Area *</label><input name="plant_area" className="gm-input" required /></div>
              <div className="field"><label>Production Line *</label><input name="production_line" className="gm-input" required /></div>
              <div className="field"><label>Category *</label><input name="category" className="gm-input" required /></div>
              <div className="field"><label>Manufacturer</label><input name="manufacturer" className="gm-input" /></div>
              <div className="field">
                <label>Criticality</label>
                <select name="criticality" className="gm-select" defaultValue="medium">
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select name="status" className="gm-select" defaultValue="operational">
                  <option value="operational">Operational</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="down">Down</option>
                  <option value="standby">Standby</option>
                </select>
              </div>
            </div>
            <div className="field" style={{ marginBottom: 16 }}>
              <label>Technical Specifications</label>
              <textarea name="specs" className="gm-textarea" rows={2} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Save Asset</button>
            </div>
          </form>
        )}

        {tab === "parts" && (
          <form onSubmit={handleCreatePart}>
            <div className="form-grid">
              <div className="field"><label>Part Number *</label><input name="part_number" className="gm-input" placeholder="MRO-BRG-224" required /></div>
              <div className="field"><label>Part Name *</label><input name="name" className="gm-input" required /></div>
              <div className="field"><label>Category *</label><input name="category" className="gm-input" defaultValue="Bearings" required /></div>
              <div className="field"><label>Bin / Warehouse *</label><input name="warehouse_location" className="gm-input" defaultValue="Warehouse A · Bin B-12" /></div>
              <div className="field"><label>Quantity On Hand *</label><input name="quantity_on_hand" type="number" min={0} defaultValue={5} className="gm-input" required /></div>
              <div className="field"><label>Reorder Point *</label><input name="reorder_point" type="number" min={0} defaultValue={2} className="gm-input" required /></div>
              <div className="field"><label>Unit</label><input name="unit" className="gm-input" defaultValue="pcs" /></div>
              <div className="field"><label>Unit Cost (USD)</label><input name="unit_cost_usd" type="number" step="0.5" defaultValue={45} className="gm-input" /></div>
              <div className="field">
                <label>Linked Asset</label>
                <select name="asset_id" className="gm-select" defaultValue="">
                  <option value="">General MRO</option>
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>{a.tag_code} — {a.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Preferred Vendor</label>
                <select name="vendor_id" className="gm-select" defaultValue="">
                  <option value="">None</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Add Part</button>
            </div>
          </form>
        )}

        {tab === "vendors" && (
          <form onSubmit={handleCreateVendor}>
            <div className="form-grid">
              <div className="field"><label>Vendor Code *</label><input name="vendor_code" className="gm-input" placeholder="VND-OEM-009" required /></div>
              <div className="field"><label>Company Name *</label><input name="name" className="gm-input" required /></div>
              <div className="field">
                <label>Category *</label>
                <select name="category" className="gm-select" defaultValue="OEM">
                  <option value="OEM">OEM</option>
                  <option value="Contractor">Contractor</option>
                  <option value="Calibration">Calibration</option>
                  <option value="Parts Supplier">Parts Supplier</option>
                </select>
              </div>
              <div className="field"><label>Specialty</label><input name="specialty" className="gm-input" placeholder="Refractory / PLC / HV" /></div>
              <div className="field"><label>Contact Person</label><input name="contact_person" className="gm-input" /></div>
              <div className="field"><label>Email</label><input name="email" type="email" className="gm-input" /></div>
              <div className="field"><label>Phone</label><input name="phone" className="gm-input" /></div>
              <div className="field"><label>SLA Response (Hours)</label><input name="sla_response_hours" type="number" min={1} defaultValue={12} className="gm-input" /></div>
              <div className="field">
                <label>Contract Status</label>
                <select name="contract_status" className="gm-select" defaultValue="active">
                  <option value="active">Active</option>
                  <option value="expiring">Expiring</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="field"><label>Contract Expiry</label><input name="contract_expiry" type="date" className="gm-input" /></div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Save Vendor</button>
            </div>
          </form>
        )}

        {tab === "purchase_orders" && (
          <form onSubmit={handleCreatePurchaseOrder}>
            <div className="form-grid">
              <div className="field"><label>PO Number *</label><input name="po_number" className="gm-input" placeholder="PO-2026-043" required /></div>
              <div className="field">
                <label>Vendor *</label>
                <select name="vendor_id" className="gm-select" required>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>{v.vendor_code} — {v.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Spare Part *</label>
                <select name="part_id" className="gm-select" required>
                  {parts.map((p) => (
                    <option key={p.id} value={p.id}>{p.part_number} — {p.name}</option>
                  ))}
                </select>
              </div>
              <div className="field"><label>Quantity *</label><input name="quantity" type="number" min={1} defaultValue={4} className="gm-input" required /></div>
              <div className="field"><label>Unit Cost (USD) *</label><input name="unit_cost" type="number" step="0.01" min={0} defaultValue={120} className="gm-input" required /></div>
              <div className="field">
                <label>Status</label>
                <select name="status" className="gm-select" defaultValue="ordered">
                  <option value="draft">Draft</option>
                  <option value="ordered">Ordered</option>
                </select>
              </div>
              <div className="field"><label>Expected Date</label><input name="expected_date" type="date" className="gm-input" /></div>
            </div>
            <div className="field" style={{ marginBottom: 16 }}>
              <label>Procurement Notes</label>
              <textarea name="notes" className="gm-textarea" rows={2} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Create PO</button>
            </div>
          </form>
        )}

        {tab === "permits" && (
          <form onSubmit={handleCreatePermit}>
            <div className="form-grid">
              <div className="field"><label>Permit Number *</label><input name="permit_number" className="gm-input" placeholder="PTW-2026-092" required /></div>
              <div className="field">
                <label>Permit Type *</label>
                <select name="permit_type" className="gm-select" defaultValue="Electrical LOTO">
                  <option value="Electrical LOTO">Electrical LOTO</option>
                  <option value="Hot Work">Hot Work</option>
                  <option value="Confined Space">Confined Space</option>
                  <option value="High Pressure">High Pressure</option>
                </select>
              </div>
              <div className="field">
                <label>Equipment *</label>
                <select name="asset_id" className="gm-select" required>
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>{a.tag_code} — {a.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Linked Work Order</label>
                <select name="work_order_id" className="gm-select" defaultValue="">
                  <option value="">None</option>
                  {workOrders.map((w) => (
                    <option key={w.id} value={w.id}>{w.wo_number} — {w.title}</option>
                  ))}
                </select>
              </div>
              <div className="field"><label>Issued To *</label><input name="issued_to" className="gm-input" defaultValue="Electrical Team" required /></div>
              <div className="field"><label>Approved By *</label><input name="approved_by" className="gm-input" defaultValue="HSE Officer" required /></div>
            </div>
            <div className="field" style={{ marginBottom: 10 }}><label>Isolation Points (LOTO Locks)</label><input name="isolation_points" className="gm-input" placeholder="MCC-02 Breaker #4 Padlock LOTO-19" /></div>
            <div className="field" style={{ marginBottom: 16 }}><label>Hazard Summary</label><textarea name="hazard_summary" className="gm-textarea" rows={2} /></div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Issue Permit</button>
            </div>
          </form>
        )}

        {tab === "handovers" && (
          <form onSubmit={handleCreateHandover}>
            <div className="form-grid">
              <div className="field">
                <label>Shift *</label>
                <select name="shift_code" className="gm-select" defaultValue="Shift A">
                  <option value="Shift A">Shift A</option>
                  <option value="Shift B">Shift B</option>
                  <option value="Shift C">Shift C</option>
                </select>
              </div>
              <div className="field"><label>Plant Area *</label><input name="plant_area" className="gm-input" defaultValue="Furnace & Melting" required /></div>
              <div className="field"><label>Outgoing Lead *</label><input name="outgoing_lead" className="gm-input" defaultValue="Budi Santoso" required /></div>
              <div className="field"><label>Incoming Lead</label><input name="incoming_lead" className="gm-input" placeholder="Optional" /></div>
            </div>
            <div className="field" style={{ marginBottom: 10 }}><label>Shift Summary *</label><textarea name="summary" className="gm-textarea" rows={2} required /></div>
            <div className="field" style={{ marginBottom: 10 }}><label>Critical Alerts</label><input name="critical_alerts" className="gm-input" /></div>
            <div className="field" style={{ marginBottom: 16 }}><label>Standby Equipment</label><input name="standby_equipment" className="gm-input" /></div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Log Handover</button>
            </div>
          </form>
        )}

        {tab === "documents" && (
          <form onSubmit={handleUploadDocument}>
            <div className="form-grid">
              <div className="field"><label>Doc Number *</label><input name="doc_number" className="gm-input" placeholder="SOP-UTL-012" required /></div>
              <div className="field"><label>Title *</label><input name="title" className="gm-input" required /></div>
              <div className="field">
                <label>Category *</label>
                <select name="category" className="gm-select" defaultValue="Manual">
                  <option value="Manual">Manual</option>
                  <option value="P&ID">P&amp;ID</option>
                  <option value="SOP">SOP</option>
                  <option value="Drawing">Drawing</option>
                  <option value="Inspection">Inspection Report</option>
                  <option value="Certificate">Certificate</option>
                </select>
              </div>
              <div className="field"><label>Version</label><input name="version" className="gm-input" defaultValue="1.0" /></div>
              <div className="field">
                <label>Linked Equipment</label>
                <select name="asset_id" className="gm-select" defaultValue="">
                  <option value="">Plant-Wide</option>
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>{a.tag_code} — {a.name}</option>
                  ))}
                </select>
              </div>
              <div className="field"><label>File *</label><input name="file" type="file" className="gm-input" required /></div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Upload</button>
            </div>
          </form>
        )}

        {tab === "schedules" && (
          <form onSubmit={handleCreateSchedule}>
            <div className="form-grid">
              <div className="field"><label>Task Title *</label><input name="title" className="gm-input" required /></div>
              <div className="field">
                <label>Type</label>
                <select name="maintenance_type" className="gm-select" defaultValue="PM">
                  <option value="PM">PM (Preventive)</option>
                  <option value="PdM">PdM (Predictive)</option>
                  <option value="Calibration">Calibration</option>
                  <option value="Overhaul">Overhaul</option>
                </select>
              </div>
              <div className="field"><label>Frequency (Days) *</label><input name="frequency_days" type="number" min={1} defaultValue={30} className="gm-input" required /></div>
              <div className="field">
                <label>Equipment *</label>
                <select name="asset_id" className="gm-select" required>
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>{a.tag_code} — {a.name}</option>
                  ))}
                </select>
              </div>
              <div className="field"><label>Assigned Team</label><input name="assigned_team" className="gm-input" defaultValue="Mechanical Team" /></div>
              <div className="field">
                <label>Priority</label>
                <select name="priority" className="gm-select" defaultValue="medium">
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="field"><label>Next Due Date *</label><input name="next_due_date" type="date" className="gm-input" required /></div>
            </div>
            <div className="field" style={{ marginBottom: 16 }}>
              <label>Checklist / Scope</label>
              <textarea name="checklist" className="gm-textarea" rows={2} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Create</button>
            </div>
          </form>
        )}

        {tab === "breakdowns" && (
          <form onSubmit={handleCreateBreakdown}>
            <div className="form-grid">
              <div className="field"><label>Incident Code *</label><input name="incident_code" className="gm-input" placeholder="INC-2026-015" required /></div>
              <div className="field">
                <label>Equipment *</label>
                <select name="asset_id" className="gm-select" required>
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>{a.tag_code} — {a.name}</option>
                  ))}
                </select>
              </div>
              <div className="field"><label>Incident Title *</label><input name="title" className="gm-input" required /></div>
              <div className="field">
                <label>Severity</label>
                <select name="severity" className="gm-select" defaultValue="major">
                  <option value="critical">Critical</option>
                  <option value="major">Major</option>
                  <option value="minor">Minor</option>
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select name="status" className="gm-select" defaultValue="open">
                  <option value="open">Open</option>
                  <option value="investigating">Investigating</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <div className="field"><label>Downtime (Hours)</label><input name="downtime_hours" type="number" step="0.5" defaultValue={0} className="gm-input" /></div>
              <div className="field"><label>Reported By</label><input name="reported_by" className="gm-input" defaultValue="Shift Engineer" /></div>
            </div>
            <div className="field" style={{ marginBottom: 10 }}><label>Symptoms</label><textarea name="symptoms" className="gm-textarea" rows={2} /></div>
            <div className="field" style={{ marginBottom: 10 }}><label>Root Cause (RCA)</label><textarea name="root_cause" className="gm-textarea" rows={2} /></div>
            <div className="field" style={{ marginBottom: 16 }}><label>Corrective Action</label><textarea name="corrective_action" className="gm-textarea" rows={2} /></div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="gm-btn gm-btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="gm-btn gm-btn-aurora">Log Incident</button>
            </div>
          </form>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
