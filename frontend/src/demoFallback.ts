import type {
  ActivityItem,
  AIQueryResponse,
  Asset,
  BreakdownLog,
  DashboardSummary,
  DocumentItem,
  LoginResponse,
  MaintenanceSchedule,
  PurchaseOrder,
  ReliabilityAnalytics,
  SafetyPermit,
  ShiftHandover,
  SparePart,
  UserProfile,
  Vendor,
  WorkOrder,
} from "./types";

const DEMO_USERS: Record<string, { password: string; profile: UserProfile }> = {
  admin: {
    password: "asahimas2026",
    profile: { id: 1, username: "admin", full_name: "Asahimas Engineering", role: "Reliability Lead", department: "Plant Reliability" },
  },
  operator: {
    password: "shift2026",
    profile: { id: 2, username: "operator", full_name: "Budi Santoso", role: "Shift A Operator", department: "Line 1 Operations" },
  },
  manager: {
    password: "plant2026",
    profile: { id: 3, username: "manager", full_name: "Siti Rahma", role: "Maintenance Manager", department: "Plant Management" },
  },
};

const nowIso = new Date().toISOString();
const dayOffset = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

const db = {
  assets: [
    { id: 1, tag_code: "ASH-FUR-101", name: "Float Glass Melting Furnace #1", plant_area: "Furnace & Melting", production_line: "Line 1", category: "Furnace", manufacturer: "Sorg", model_number: "650TPD", serial_number: "SG-101", criticality: "critical", status: "operational", install_date: "2020-03-15", specs: "650 TPD regenerative end-fired furnace, 1580 °C", created_at: nowIso },
    { id: 2, tag_code: "ASH-CMP-204", name: "Centrifugal Air Compressor B", plant_area: "Automotive Tempering & Utility", production_line: "Utilities", category: "Compressor", manufacturer: "Atlas Copco", model_number: "ZH 15000", serial_number: "AC-204", criticality: "high", status: "operational", install_date: "2021-06-10", specs: "Oil-free centrifugal, 1200 kW, 8.5 bar", created_at: nowIso },
    { id: 3, tag_code: "ASH-TIN-102", name: "Tin Bath Nitrogen Inerting Blower", plant_area: "Tin Bath & Forming", production_line: "Line 1", category: "Blower", manufacturer: "Howden", model_number: "HV-420", serial_number: "HD-102", criticality: "critical", status: "maintenance", install_date: "2020-08-01", specs: "VFD 160 kW, N2/H2 atmosphere seal", created_at: nowIso },
    { id: 4, tag_code: "ASH-CUT-301", name: "CNC Auto Glass Cutting Bridge #1", plant_area: "Cold End & Cutting", production_line: "Line 1", category: "CNC", manufacturer: "Bystronic", model_number: "FloatCut 6000", serial_number: "BY-301", criticality: "high", status: "operational", install_date: "2022-01-20", specs: "Servo X/Y bridge, 3660 mm max ribbon", created_at: nowIso },
    { id: 5, tag_code: "ASH-PMP-405", name: "Cooling Tower Circulation Pump #3", plant_area: "Automotive Tempering & Utility", production_line: "Cooling Loop", category: "Pump", manufacturer: "KSB", model_number: "Omega 350", serial_number: "KS-405", criticality: "critical", status: "down", install_date: "2019-11-12", specs: "1800 m3/h @ 38m head, 250 kW", created_at: nowIso },
    { id: 6, tag_code: "ASH-AUT-501", name: "Automotive Glass Tempering Furnace", plant_area: "Automotive Tempering & Utility", production_line: "Auto Line", category: "Furnace", manufacturer: "Glaston", model_number: "FC-Series", serial_number: "GL-501", criticality: "high", status: "operational", install_date: "2023-02-14", specs: "Convection bending & quench, 680 °C", created_at: nowIso },
  ] as Asset[],
  vendors: [
    { id: 1, vendor_code: "VND-ATLS-01", name: "Atlas Copco Indonesia", category: "OEM Compressor", specialty: "Centrifugal Compressors", contact_person: "Hendri Wijaya", email: "service@atlascopco.co.id", phone: "+62-21-7801008", address: "Cikarang Industrial Estate", contract_status: "active", sla_response_hours: 4, contract_expiry: "2027-06-30", rating: 4.9, notes: "24/7 emergency centrifugal compressor support", created_at: nowIso },
    { id: 2, vendor_code: "VND-KSB-02", name: "KSB Pumps & Valves", category: "Rotating Equipment", specialty: "Circulation Pumps & Seals", contact_person: "Rina Kusuma", email: "support@ksb.co.id", phone: "+62-21-8998210", address: "Karawang Plant Zone B", contract_status: "active", sla_response_hours: 6, contract_expiry: "2027-03-15", rating: 4.7, notes: "Mechanical seal & impeller overhaul partner", created_at: nowIso },
    { id: 3, vendor_code: "VND-SIEM-03", name: "Siemens Industrial Drives", category: "Automation & VFD", specialty: "SINAMICS VFD & PLC", contact_person: "Andi Pratama", email: "drives@siemens.co.id", phone: "+62-21-2455510", address: "Jakarta Selatan", contract_status: "active", sla_response_hours: 4, contract_expiry: "2026-12-31", rating: 4.8, notes: "SINAMICS VFD & PLC calibration", created_at: nowIso },
  ] as Vendor[],
  parts: [
    { id: 1, part_number: "PRT-BRG-631", name: "SKF 6318 Deep Groove Bearing", category: "Bearings", warehouse_location: "WH-A / Rack 04", asset_id: 5, vendor_id: 2, quantity_on_hand: 1, reorder_point: 3, unit: "pcs", unit_cost_usd: 280, created_at: nowIso },
    { id: 2, part_number: "PRT-SEL-095", name: "Burgmann 95mm Mechanical Seal", category: "Seals", warehouse_location: "WH-A / Rack 07", asset_id: 5, vendor_id: 2, quantity_on_hand: 1, reorder_point: 2, unit: "set", unit_cost_usd: 940, created_at: nowIso },
    { id: 3, part_number: "PRT-FLT-400", name: "VFD Cabinet Air Filter 400x400", category: "Filters", warehouse_location: "WH-B / Bin 12", asset_id: 3, vendor_id: 3, quantity_on_hand: 14, reorder_point: 5, unit: "pcs", unit_cost_usd: 45, created_at: nowIso },
    { id: 4, part_number: "PRT-OIL-220", name: "Roto-Z Centrifugal Compressor Oil", category: "Lubricants", warehouse_location: "WH-C / Drum 02", asset_id: 2, vendor_id: 1, quantity_on_hand: 2, reorder_point: 4, unit: "drum", unit_cost_usd: 620, created_at: nowIso },
  ] as SparePart[],
  workOrders: [
    { id: 1, wo_number: "WO-2026-0106", title: "Replace Cooling Pump #3 Mechanical Seal & Laser Align", work_type: "corrective", priority: "critical", status: "in_progress", asset_id: 5, vendor_id: 2, assigned_to: "Budi Santoso", due_date: dayOffset(0), estimated_hours: 6, actual_hours: 4.5, estimated_cost_usd: 1850, actual_cost_usd: 1420, description: "Pump isolated under LOTO PTW-2026-091; replacing DE bearing & seal.", completion_notes: "", created_at: nowIso, completed_at: null },
    { id: 2, wo_number: "WO-2026-0107", title: "Tin Bath Blower VFD Heatsink & Filter PM", work_type: "preventive", priority: "high", status: "open", asset_id: 3, vendor_id: 3, assigned_to: "Asahimas Engineering", due_date: dayOffset(2), estimated_hours: 3, actual_hours: 0, estimated_cost_usd: 320, actual_cost_usd: 0, description: "Clean IGBT heatsink and inspect drive cabinet airflow.", completion_notes: "", created_at: nowIso, completed_at: null },
    { id: 3, wo_number: "WO-2026-0105", title: "Furnace #1 Crown IR Thermography Scan", work_type: "inspection", priority: "medium", status: "completed", asset_id: 1, vendor_id: null, assigned_to: "Asahimas Engineering", due_date: dayOffset(-2), estimated_hours: 2, actual_hours: 2, estimated_cost_usd: 150, actual_cost_usd: 150, description: "Bi-weekly refractory hotspot check.", completion_notes: "All zones nominal (<310 C).", created_at: nowIso, completed_at: nowIso },
  ] as WorkOrder[],
  purchaseOrders: [
    { id: 1, po_number: "PO-2026-043", vendor_id: 2, part_id: 2, quantity: 4, unit_cost: 940, total_cost: 3760, status: "ordered", expected_date: dayOffset(4), notes: "Urgent replenishment for Cooling Pump #3", created_at: nowIso },
    { id: 2, po_number: "PO-2026-042", vendor_id: 1, part_id: 4, quantity: 6, unit_cost: 620, total_cost: 3720, status: "received", expected_date: dayOffset(-3), notes: "Quarterly compressor oil stock", created_at: nowIso },
  ] as PurchaseOrder[],
  permits: [
    { id: 1, permit_number: "PTW-2026-091", permit_type: "Electrical LOTO", asset_id: 5, work_order_id: 1, hazard_summary: "400V motor isolation & pressurized cooling water line", isolation_points: "MCC-02 Breaker #4 · Padlock LOTO-19 · Suction/Discharge Valves", issued_to: "Budi Santoso", approved_by: "Siti Rahma", status: "active", created_at: nowIso, cleared_at: null },
    { id: 2, permit_number: "PTW-2026-090", permit_type: "Hot Work", asset_id: 1, work_order_id: null, hazard_summary: "Refractory casing weld inspection near furnace throat", isolation_points: "Gas Purge Verified · Fire Watch Assigned", issued_to: "Mechanical Team", approved_by: "Asahimas Engineering", status: "cleared", created_at: nowIso, cleared_at: nowIso },
  ] as SafetyPermit[],
  handovers: [
    { id: 1, shift_code: "Shift A", plant_area: "Utility & Cooling", outgoing_lead: "Budi Santoso", incoming_lead: "", summary: "Pump #3 isolated for mechanical seal replacement; standby Pump #2 running nominal at 3.7 bar.", critical_alerts: "PTW-2026-091 active on MCC-02 Breaker #4", standby_equipment: "Cooling Pump #2 running", status: "pending_ack", created_at: nowIso, acknowledged_at: null },
    { id: 2, shift_code: "Shift C", plant_area: "Furnace & Melting", outgoing_lead: "Asahimas Engineering", incoming_lead: "Budi Santoso", summary: "Furnace #1 crown temperature steady at 1568 °C; regenerator reversal cycle normal.", critical_alerts: "None", standby_equipment: "Combustion Fan B on hot standby", status: "acknowledged", created_at: nowIso, acknowledged_at: nowIso },
  ] as ShiftHandover[],
  schedules: [
    { id: 1, title: "Furnace Crown & Regenerator IR Thermography", maintenance_type: "PdM", frequency_days: 14, asset_id: 1, assigned_team: "Reliability Team", priority: "critical", last_completed_date: dayOffset(-10), next_due_date: dayOffset(4), status: "scheduled", checklist: "Scan crown, throat, regenerator walls.", created_at: nowIso },
    { id: 2, title: "Compressor Oil & Vibration Spectrum Check", maintenance_type: "PM", frequency_days: 30, asset_id: 2, assigned_team: "Utility Mechanical", priority: "high", last_completed_date: dayOffset(-33), next_due_date: dayOffset(-3), status: "overdue", checklist: "Sample lube oil, inspect drain traps.", created_at: nowIso },
    { id: 3, title: "CNC Cutting Bridge Linear Rail Calibration", maintenance_type: "Calibration", frequency_days: 7, asset_id: 4, assigned_team: "Automation & Cold End", priority: "medium", last_completed_date: dayOffset(-5), next_due_date: dayOffset(2), status: "scheduled", checklist: "Clean optical encoders, verify score pressure.", created_at: nowIso },
  ] as MaintenanceSchedule[],
  breakdowns: [
    { id: 1, incident_code: "INC-2026-014", asset_id: 5, title: "Cooling Pump #3 Mechanical Seal Leakage", severity: "critical", status: "investigating", occurred_at: nowIso, resolved_at: null, downtime_hours: 6.0, symptoms: "11.2 mm/s DE vibration and seal leakage.", root_cause: "Shaft misalignment after coupling insert wear.", corrective_action: "Isolated pump; replacing seal & laser-aligning.", parts_replaced: "Burgmann Seal 95mm, SKF 6318", reported_by: "Shift B", created_at: nowIso },
    { id: 2, incident_code: "INC-2026-011", asset_id: 3, title: "Tin Bath Blower VFD Overcurrent Trip", severity: "major", status: "resolved", occurred_at: nowIso, resolved_at: nowIso, downtime_hours: 2.5, symptoms: "VFD fault F001 during ramp-up.", root_cause: "Dust accumulation on heatsink.", corrective_action: "Cleaned drive cabinet & replaced panel filter.", parts_replaced: "Cabinet Filter 400x400", reported_by: "Shift A", created_at: nowIso },
  ] as BreakdownLog[],
  documents: [
    { id: 1, doc_number: "SOP-FUR-001", title: "Furnace Refractory Thermal Scanning SOP", category: "SOP", version: "2.1", asset_id: 1, file_name: "sop_furnace_thermal.txt", file_size: 4200, mime_type: "text/plain", uploaded_by: "Reliability Engineering", notes: "Standard IR thermography SOP", created_at: nowIso },
    { id: 2, doc_number: "MAN-CMP-204", title: "Atlas Copco ZH 15000 Maintenance Manual", category: "Manual", version: "1.4", asset_id: 2, file_name: "zh15000_manual.txt", file_size: 18400, mime_type: "text/plain", uploaded_by: "Utility Maintenance", notes: "Impeller clearance tolerances", created_at: nowIso },
    { id: 3, doc_number: "PID-TIN-102", title: "Tin Bath N2/H2 Distribution P&ID", category: "P&ID", version: "3.0", asset_id: 3, file_name: "tin_bath_pid.txt", file_size: 9600, mime_type: "text/plain", uploaded_by: "Process Engineering", notes: "As-built P&ID", created_at: nowIso },
  ] as DocumentItem[],
};

function computeSummary(): DashboardSummary {
  const operational = db.assets.filter((a) => a.status === "operational").length;
  const down = db.assets.filter((a) => a.status === "down").length;
  const overdue = db.schedules.filter((s) => s.status === "overdue").length;
  const dueSoon = db.schedules.filter((s) => s.status === "scheduled").length;
  const openBd = db.breakdowns.filter((b) => b.status !== "resolved").length;
  const totalDt = db.breakdowns.reduce((acc, b) => acc + b.downtime_hours, 0);
  const openWOs = db.workOrders.filter((w) => w.status !== "completed" && w.status !== "cancelled").length;
  const lowParts = db.parts.filter((p) => p.quantity_on_hand <= p.reorder_point).length;
  const cost = db.workOrders.reduce((acc, w) => acc + (w.actual_cost_usd || w.estimated_cost_usd), 0);
  return {
    total_assets: db.assets.length,
    operational_assets: operational,
    down_assets: down,
    total_documents: db.documents.length,
    total_schedules: db.schedules.length,
    overdue_schedules: overdue,
    due_soon_schedules: dueSoon,
    open_breakdowns: openBd,
    total_breakdowns: db.breakdowns.length,
    total_downtime_hours: Number(totalDt.toFixed(2)),
    mttr_hours: db.breakdowns.length ? Number((totalDt / db.breakdowns.length).toFixed(2)) : 0,
    open_work_orders: openWOs,
    low_stock_parts: lowParts,
    active_vendors: db.vendors.length,
    total_maintenance_cost: cost,
    pm_compliance_pct: db.schedules.length ? Math.round(((db.schedules.length - overdue) / db.schedules.length) * 1000) / 10 : 100,
  };
}

function computeActivity(): ActivityItem[] {
  return [
    ...db.workOrders.map((w) => ({ id: w.id, entity_type: "work_order", code: w.wo_number, title: w.title, status: w.status, priority_or_severity: w.priority, actor: w.assigned_to, timestamp: w.created_at, summary: `$${w.actual_cost_usd || w.estimated_cost_usd} · ${w.estimated_hours}h` })),
    ...db.breakdowns.map((b) => ({ id: b.id, entity_type: "breakdown", code: b.incident_code, title: b.title, status: b.status, priority_or_severity: b.severity, actor: b.reported_by, timestamp: b.occurred_at, summary: `${b.downtime_hours}h downtime` })),
    ...db.purchaseOrders.map((p) => ({ id: p.id, entity_type: "purchase_order", code: p.po_number, title: `${p.quantity} units ordered`, status: p.status, priority_or_severity: "medium", actor: "Procurement", timestamp: p.created_at, summary: `$${p.total_cost}` })),
  ];
}

function computeReliability(): ReliabilityAnalytics {
  return {
    area_breakdown: [
      { plant_area: "Furnace & Melting", asset_count: 1, downtime_hours: 0, open_work_orders: 0, maintenance_cost: 150, availability_pct: 100 },
      { plant_area: "Tin Bath & Forming", asset_count: 1, downtime_hours: 2.5, open_work_orders: 1, maintenance_cost: 320, availability_pct: 94.5 },
      { plant_area: "Cold End & Cutting", asset_count: 1, downtime_hours: 0, open_work_orders: 0, maintenance_cost: 0, availability_pct: 100 },
      { plant_area: "Automotive Tempering & Utility", asset_count: 3, downtime_hours: 6.0, open_work_orders: 1, maintenance_cost: 1850, availability_pct: 86.2 },
    ],
    bad_actors: [
      { asset_id: 5, tag_code: "ASH-PMP-405", name: "Cooling Tower Circulation Pump #3", plant_area: "Automotive Tempering & Utility", downtime_hours: 6.0, breakdown_count: 1, status: "down" },
      { asset_id: 3, tag_code: "ASH-TIN-102", name: "Tin Bath Nitrogen Inerting Blower", plant_area: "Tin Bath & Forming", downtime_hours: 2.5, breakdown_count: 1, status: "maintenance" },
    ],
    telemetry: [
      { asset_id: 1, tag_code: "ASH-FUR-101", asset_name: "Melting Furnace #1", metric_name: "Crown Temp", unit: "°C", current_value: 1568, warning_limit: 1590, critical_limit: 1610, status: "nominal", history: [1562, 1564, 1565, 1567, 1566, 1568, 1569, 1568] },
      { asset_id: 2, tag_code: "ASH-CMP-204", asset_name: "Air Compressor B", metric_name: "Vibration", unit: "mm/s", current_value: 3.8, warning_limit: 5.5, critical_limit: 8.0, status: "nominal", history: [3.4, 3.5, 3.6, 3.7, 3.9, 3.8, 3.7, 3.8] },
      { asset_id: 5, tag_code: "ASH-PMP-405", asset_name: "Cooling Pump #3", metric_name: "DE Bearing Vib", unit: "mm/s", current_value: 11.2, warning_limit: 6.0, critical_limit: 9.0, status: "critical", history: [4.8, 5.2, 6.4, 7.8, 9.1, 10.4, 11.0, 11.2] },
    ],
  };
}

export async function handleDemoFallback<T>(url: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || "GET").toUpperCase();
  const body = init?.body && typeof init.body === "string" ? JSON.parse(init.body) : {};
  const [path, qs] = url.split("?");
  const params = new URLSearchParams(qs || "");
  const q = (params.get("q") || "").toLowerCase();

  if (path === "/api/auth/login" && method === "POST") {
    const entry = DEMO_USERS[String(body.username || "").toLowerCase()];
    if (!entry || entry.password !== body.password) {
      throw new Error("Invalid username or password");
    }
    return { access_token: `demo-token-${entry.profile.username}`, token_type: "bearer", user: entry.profile } as T;
  }
  if (path === "/api/auth/me") {
    const raw = localStorage.getItem("adb_user");
    if (raw) return JSON.parse(raw) as T;
    return DEMO_USERS.admin.profile as T;
  }
  if (path === "/api/dashboard/summary") return computeSummary() as T;
  if (path === "/api/activity") return computeActivity() as T;
  if (path === "/api/analytics/reliability") return computeReliability() as T;
  if (path === "/api/ai/query" && method === "POST") {
    const query = String(body.query || "").toLowerCase();
    const res: AIQueryResponse = {
      query: String(body.query || ""),
      intent: "demo_insight",
      answer: `Demo mode insight for "${body.query}": ${db.workOrders.filter((w) => w.status !== "completed").length} open work orders, ${db.parts.filter((p) => p.quantity_on_hand <= p.reorder_point).length} low-stock parts, and ${db.schedules.filter((s) => s.status === "overdue").length} overdue PM.`,
      metrics: {
        open_work_orders: db.workOrders.filter((w) => w.status !== "completed").length,
        low_stock_parts: db.parts.filter((p) => p.quantity_on_hand <= p.reorder_point).length,
      },
      records: query.includes("part") || query.includes("stock")
        ? db.parts.filter((p) => p.quantity_on_hand <= p.reorder_point).map((p) => ({ type: "part", id: p.id, code: p.part_number, title: p.name, status: "low", details: `${p.quantity_on_hand} ${p.unit} left` }))
        : db.workOrders.map((w) => ({ type: "work_order", id: w.id, code: w.wo_number, title: w.title, status: w.status, details: w.assigned_to })),
    };
    return res as T;
  }

  if (path === "/api/assets" && method === "GET") {
    return (q ? db.assets.filter((a) => `${a.tag_code} ${a.name} ${a.plant_area}`.toLowerCase().includes(q)) : db.assets) as T;
  }
  if (path === "/api/assets" && method === "POST") {
    const item = { id: Date.now(), ...body, created_at: new Date().toISOString() } as Asset;
    db.assets.unshift(item);
    return item as T;
  }
  if (path.startsWith("/api/assets/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.assets = db.assets.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/work-orders" && method === "GET") return db.workOrders as T;
  if (path === "/api/work-orders" && method === "POST") {
    const item = { id: Date.now(), actual_hours: 0, actual_cost_usd: 0, completion_notes: "", completed_at: null, created_at: new Date().toISOString(), ...body } as WorkOrder;
    db.workOrders.unshift(item);
    return item as T;
  }
  if (path.match(/^\/api\/work-orders\/\d+\/complete$/) && method === "POST") {
    const id = Number(path.split("/")[3]);
    const item = db.workOrders.find((x) => x.id === id);
    if (item) { item.status = "completed"; item.completed_at = new Date().toISOString(); Object.assign(item, body); }
    return item as T;
  }
  if (path.startsWith("/api/work-orders/") && method === "PATCH") {
    const id = Number(path.split("/").pop());
    const item = db.workOrders.find((x) => x.id === id);
    if (item) Object.assign(item, body);
    return item as T;
  }
  if (path.startsWith("/api/work-orders/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.workOrders = db.workOrders.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/parts" && method === "GET") return db.parts as T;
  if (path === "/api/parts" && method === "POST") {
    const item = { id: Date.now(), created_at: new Date().toISOString(), ...body } as SparePart;
    db.parts.unshift(item);
    return item as T;
  }
  if (path.match(/^\/api\/parts\/\d+\/adjust$/) && method === "POST") {
    const id = Number(path.split("/")[3]);
    const item = db.parts.find((x) => x.id === id);
    if (item) item.quantity_on_hand = Math.max(0, item.quantity_on_hand + Number(body.delta || 0));
    return item as T;
  }
  if (path.startsWith("/api/parts/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.parts = db.parts.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/vendors" && method === "GET") return db.vendors as T;
  if (path === "/api/vendors" && method === "POST") {
    const item = { id: Date.now(), created_at: new Date().toISOString(), ...body } as Vendor;
    db.vendors.unshift(item);
    return item as T;
  }
  if (path.startsWith("/api/vendors/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.vendors = db.vendors.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/purchase-orders" && method === "GET") return db.purchaseOrders as T;
  if (path === "/api/purchase-orders" && method === "POST") {
    const item = { id: Date.now(), total_cost: Number(body.quantity || 1) * Number(body.unit_cost || 0), created_at: new Date().toISOString(), ...body } as PurchaseOrder;
    db.purchaseOrders.unshift(item);
    return item as T;
  }
  if (path.match(/^\/api\/purchase-orders\/\d+\/receive$/) && method === "POST") {
    const id = Number(path.split("/")[3]);
    const item = db.purchaseOrders.find((x) => x.id === id);
    if (item && item.status !== "received") {
      item.status = "received";
      const part = db.parts.find((p) => p.id === item.part_id);
      if (part) part.quantity_on_hand += item.quantity;
    }
    return item as T;
  }
  if (path.startsWith("/api/purchase-orders/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.purchaseOrders = db.purchaseOrders.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/permits" && method === "GET") return db.permits as T;
  if (path === "/api/permits" && method === "POST") {
    const item = { id: Date.now(), status: "active", cleared_at: null, created_at: new Date().toISOString(), ...body } as SafetyPermit;
    db.permits.unshift(item);
    return item as T;
  }
  if (path.match(/^\/api\/permits\/\d+\/clear$/) && method === "POST") {
    const id = Number(path.split("/")[3]);
    const item = db.permits.find((x) => x.id === id);
    if (item) { item.status = "cleared"; item.cleared_at = new Date().toISOString(); }
    return item as T;
  }
  if (path.startsWith("/api/permits/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.permits = db.permits.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/handovers" && method === "GET") return db.handovers as T;
  if (path === "/api/handovers" && method === "POST") {
    const item = { id: Date.now(), status: "pending_ack", acknowledged_at: null, created_at: new Date().toISOString(), ...body } as ShiftHandover;
    db.handovers.unshift(item);
    return item as T;
  }
  if (path.match(/^\/api\/handovers\/\d+\/acknowledge$/) && method === "POST") {
    const id = Number(path.split("/")[3]);
    const item = db.handovers.find((x) => x.id === id);
    if (item) { item.status = "acknowledged"; item.acknowledged_at = new Date().toISOString(); if (body.incoming_lead) item.incoming_lead = body.incoming_lead; }
    return item as T;
  }
  if (path.startsWith("/api/handovers/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.handovers = db.handovers.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/documents" && method === "GET") return db.documents as T;
  if (path.startsWith("/api/documents/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.documents = db.documents.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/schedules" && method === "GET") return db.schedules as T;
  if (path === "/api/schedules" && method === "POST") {
    const item = { id: Date.now(), status: "scheduled", last_completed_date: null, created_at: new Date().toISOString(), ...body } as MaintenanceSchedule;
    db.schedules.unshift(item);
    return item as T;
  }
  if (path.match(/^\/api\/schedules\/\d+\/complete$/) && method === "POST") {
    const id = Number(path.split("/")[3]);
    const item = db.schedules.find((x) => x.id === id);
    if (item) { item.status = "scheduled"; item.last_completed_date = dayOffset(0); item.next_due_date = dayOffset(item.frequency_days); }
    return item as T;
  }
  if (path.startsWith("/api/schedules/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.schedules = db.schedules.filter((x) => x.id !== id);
    return undefined as T;
  }

  if (path === "/api/breakdowns" && method === "GET") return db.breakdowns as T;
  if (path === "/api/breakdowns" && method === "POST") {
    const item = { id: Date.now(), resolved_at: null, created_at: new Date().toISOString(), ...body } as BreakdownLog;
    db.breakdowns.unshift(item);
    return item as T;
  }
  if (path.startsWith("/api/breakdowns/") && method === "PATCH") {
    const id = Number(path.split("/").pop());
    const item = db.breakdowns.find((x) => x.id === id);
    if (item) Object.assign(item, body);
    return item as T;
  }
  if (path.startsWith("/api/breakdowns/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    db.breakdowns = db.breakdowns.filter((x) => x.id !== id);
    return undefined as T;
  }

  return [] as unknown as T;
}
