export interface Asset {
  id: number;
  tag_code: string;
  name: string;
  plant_area: string;
  production_line: string;
  category: string;
  manufacturer: string;
  model_number: string;
  serial_number: string;
  criticality: string;
  status: string;
  install_date: string | null;
  specs: string;
  created_at: string;
}

export interface DocumentItem {
  id: number;
  doc_number: string;
  title: string;
  category: string;
  version: string;
  asset_id: number | null;
  file_name: string;
  file_size: number;
  mime_type: string;
  uploaded_by: string;
  notes: string;
  created_at: string;
}

export interface MaintenanceSchedule {
  id: number;
  title: string;
  maintenance_type: string;
  frequency_days: number;
  asset_id: number;
  assigned_team: string;
  priority: string;
  last_completed_date: string | null;
  next_due_date: string;
  status: string;
  checklist: string;
  created_at: string;
}

export interface BreakdownLog {
  id: number;
  incident_code: string;
  asset_id: number;
  title: string;
  severity: string;
  status: string;
  occurred_at: string;
  resolved_at: string | null;
  downtime_hours: number;
  symptoms: string;
  root_cause: string;
  corrective_action: string;
  parts_replaced: string;
  reported_by: string;
  created_at: string;
}

export interface Vendor {
  id: number;
  vendor_code: string;
  name: string;
  category: string;
  specialty: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  contract_status: string;
  sla_response_hours: number;
  rating: number;
  contract_expiry: string | null;
  notes: string;
  created_at: string;
}

export interface SparePart {
  id: number;
  part_number: string;
  name: string;
  category: string;
  asset_id: number | null;
  vendor_id: number | null;
  warehouse_location: string;
  quantity_on_hand: number;
  reorder_point: number;
  unit: string;
  unit_cost_usd: number;
  lead_time_days: number;
  notes: string;
  created_at: string;
}

export interface SparePartAdjust {
  delta: number;
  reason?: string;
}

export interface WorkOrder {
  id: number;
  wo_number: string;
  title: string;
  work_type: string;
  priority: string;
  status: string;
  asset_id: number;
  vendor_id: number | null;
  assigned_to: string;
  due_date: string | null;
  completed_at: string | null;
  estimated_hours: number;
  actual_hours: number;
  estimated_cost_usd: number;
  actual_cost_usd: number;
  description: string;
  completion_notes: string;
  created_at: string;
}

export interface WorkOrderComplete {
  actual_hours?: number;
  actual_cost_usd?: number;
  completion_notes?: string;
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  vendor_id: number;
  part_id: number;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  status: string;
  expected_date: string | null;
  notes: string;
  created_at: string;
}

export interface ActivityItem {
  id: number;
  entity_type: string;
  code: string;
  title: string;
  status: string;
  priority_or_severity: string;
  actor: string;
  timestamp: string;
  summary: string;
}

export interface SafetyPermit {
  id: number;
  permit_number: string;
  permit_type: string;
  asset_id: number;
  work_order_id: number | null;
  hazard_summary: string;
  isolation_points: string;
  issued_to: string;
  approved_by: string;
  status: string;
  created_at: string;
  cleared_at: string | null;
}

export interface AreaReliability {
  plant_area: string;
  asset_count: number;
  downtime_hours: number;
  open_work_orders: number;
  maintenance_cost: number;
  availability_pct: number;
}

export interface BadActor {
  asset_id: number;
  tag_code: string;
  name: string;
  plant_area: string;
  downtime_hours: number;
  breakdown_count: number;
  status: string;
}

export interface TelemetryChannel {
  asset_id: number;
  tag_code: string;
  asset_name: string;
  metric_name: string;
  unit: string;
  current_value: number;
  warning_limit: number;
  critical_limit: number;
  status: string;
  history: number[];
}

export interface ReliabilityAnalytics {
  area_breakdown: AreaReliability[];
  bad_actors: BadActor[];
  telemetry: TelemetryChannel[];
}

export interface ShiftHandover {
  id: number;
  shift_code: string;
  plant_area: string;
  outgoing_lead: string;
  incoming_lead: string;
  summary: string;
  critical_alerts: string;
  standby_equipment: string;
  status: string;
  created_at: string;
  acknowledged_at: string | null;
}

export interface UserProfile {
  id: number;
  username: string;
  full_name: string;
  role: string;
  department: string;
  access_level?: string;
  email?: string;
  phone?: string;
  allowed_portals?: string;
  permissions?: string;
  is_active?: boolean;
  last_login_at?: string | null;
  created_at?: string | null;
}

export interface AdminUserCreate {
  username: string;
  full_name: string;
  role: string;
  department: string;
  access_level: string;
  email?: string;
  phone?: string;
  allowed_portals?: string;
  permissions?: string;
  password: string;
  is_active?: boolean;
}

export interface AdminUserUpdate {
  full_name?: string;
  role?: string;
  department?: string;
  access_level?: string;
  email?: string;
  phone?: string;
  allowed_portals?: string;
  permissions?: string;
  is_active?: boolean;
}

export interface SystemConfig {
  site_name: string;
  plant_name: string;
  announcement_banner: string;
  announcement_level: "info" | "warning" | "critical" | string;
  maintenance_mode: boolean;
  enable_smts_portal: boolean;
  enable_tools_portal: boolean;
  enable_teka_portal: boolean;
  allow_self_registration: boolean;
}

export interface AuditLogItem {
  id: number;
  actor_username: string;
  actor_name: string;
  action: string;
  target: string;
  details: string;
  created_at: string;
}

export interface BackupEntry {
  filename?: string;
  file_name?: string;
  size_bytes: number;
  created_at: string;
}

export interface AdminOverview {
  db_engine: string;
  total_users: number;
  active_users: number;
  admin_users: number;
  counts: Record<string, number>;
  backup_count: number;
  latest_backup: BackupEntry | null;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface AIQueryRecord {
  type: string;
  id: number;
  code: string;
  title: string;
  status: string;
  details: string;
}

export interface AIQueryResponse {
  query: string;
  intent: string;
  answer: string;
  metrics: Record<string, number>;
  records: AIQueryRecord[];
}

export interface DashboardSummary {
  total_assets: number;
  operational_assets: number;
  down_assets: number;
  total_documents: number;
  total_schedules: number;
  overdue_schedules: number;
  due_soon_schedules: number;
  open_breakdowns: number;
  total_breakdowns: number;
  total_downtime_hours: number;
  mttr_hours: number;
  open_work_orders: number;
  low_stock_parts: number;
  active_vendors: number;
  total_maintenance_cost: number;
  pm_compliance_pct: number;
}
