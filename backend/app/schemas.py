from datetime import date, datetime
from typing import Any, Optional
from pydantic import BaseModel, ConfigDict, Field


# --- Assets ---
class AssetBase(BaseModel):
    tag_code: str = Field(..., min_length=1, max_length=64)
    name: str = Field(..., min_length=1, max_length=200)
    plant_area: str = Field(..., min_length=1, max_length=120)
    production_line: str = Field(..., min_length=1, max_length=120)
    category: str = Field(..., min_length=1, max_length=100)
    manufacturer: str = ""
    model_number: str = ""
    serial_number: str = ""
    criticality: str = "medium"
    status: str = "operational"
    install_date: Optional[date] = None
    specs: str = ""


class AssetCreate(AssetBase):
    pass


class AssetUpdate(BaseModel):
    name: Optional[str] = None
    plant_area: Optional[str] = None
    production_line: Optional[str] = None
    category: Optional[str] = None
    manufacturer: Optional[str] = None
    model_number: Optional[str] = None
    serial_number: Optional[str] = None
    criticality: Optional[str] = None
    status: Optional[str] = None
    install_date: Optional[date] = None
    specs: Optional[str] = None


class AssetOut(AssetBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Documents ---
class DocumentOut(BaseModel):
    id: int
    doc_number: str
    title: str
    category: str
    version: str
    asset_id: Optional[int] = None
    file_name: str
    file_size: int
    mime_type: str
    uploaded_by: str
    notes: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Maintenance Schedules ---
class ScheduleBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    maintenance_type: str = "PM"
    frequency_days: int = Field(default=30, ge=1)
    asset_id: int
    assigned_team: str = "Mechanical Team"
    priority: str = "medium"
    last_completed_date: Optional[date] = None
    next_due_date: date
    status: str = "scheduled"
    checklist: str = ""


class ScheduleCreate(ScheduleBase):
    pass


class ScheduleUpdate(BaseModel):
    title: Optional[str] = None
    maintenance_type: Optional[str] = None
    frequency_days: Optional[int] = Field(default=None, ge=1)
    assigned_team: Optional[str] = None
    priority: Optional[str] = None
    last_completed_date: Optional[date] = None
    next_due_date: Optional[date] = None
    status: Optional[str] = None
    checklist: Optional[str] = None


class ScheduleOut(ScheduleBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Breakdowns ---
class BreakdownBase(BaseModel):
    incident_code: str = Field(..., min_length=1, max_length=64)
    asset_id: int
    title: str = Field(..., min_length=1, max_length=250)
    severity: str = "major"
    status: str = "open"
    occurred_at: datetime
    resolved_at: Optional[datetime] = None
    downtime_hours: float = Field(default=0.0, ge=0.0)
    symptoms: str = ""
    root_cause: str = ""
    corrective_action: str = ""
    parts_replaced: str = ""
    reported_by: str = "Shift Operator"


class BreakdownCreate(BreakdownBase):
    pass


class BreakdownUpdate(BaseModel):
    title: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    resolved_at: Optional[datetime] = None
    downtime_hours: Optional[float] = Field(default=None, ge=0.0)
    symptoms: Optional[str] = None
    root_cause: Optional[str] = None
    corrective_action: Optional[str] = None
    parts_replaced: Optional[str] = None


class BreakdownOut(BreakdownBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Vendors (CRM) ---
class VendorBase(BaseModel):
    vendor_code: str = Field(..., min_length=1, max_length=64)
    name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=100)
    specialty: str = ""
    contact_person: str = ""
    email: str = ""
    phone: str = ""
    address: str = ""
    contract_status: str = "active"
    sla_response_hours: int = Field(default=24, ge=1)
    rating: float = Field(default=4.5, ge=0.0, le=5.0)
    contract_expiry: Optional[date] = None
    notes: str = ""


class VendorCreate(VendorBase):
    pass


class VendorUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    specialty: Optional[str] = None
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    contract_status: Optional[str] = None
    sla_response_hours: Optional[int] = Field(default=None, ge=1)
    rating: Optional[float] = Field(default=None, ge=0.0, le=5.0)
    contract_expiry: Optional[date] = None
    notes: Optional[str] = None


class VendorOut(VendorBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Spare Parts ---
class SparePartBase(BaseModel):
    part_number: str = Field(..., min_length=1, max_length=64)
    name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=100)
    asset_id: Optional[int] = None
    vendor_id: Optional[int] = None
    warehouse_location: str = "Main Warehouse A"
    quantity_on_hand: int = Field(default=0, ge=0)
    reorder_point: int = Field(default=2, ge=0)
    unit: str = "pcs"
    unit_cost_usd: float = Field(default=0.0, ge=0.0)
    lead_time_days: int = Field(default=14, ge=0)
    notes: str = ""


class SparePartCreate(SparePartBase):
    pass


class SparePartUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    asset_id: Optional[int] = None
    vendor_id: Optional[int] = None
    warehouse_location: Optional[str] = None
    quantity_on_hand: Optional[int] = Field(default=None, ge=0)
    reorder_point: Optional[int] = Field(default=None, ge=0)
    unit: Optional[str] = None
    unit_cost_usd: Optional[float] = Field(default=None, ge=0.0)
    lead_time_days: Optional[int] = Field(default=None, ge=0)
    notes: Optional[str] = None


class SparePartAdjust(BaseModel):
    delta: int
    reason: str = ""


class SparePartOut(SparePartBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Work Orders ---
class WorkOrderBase(BaseModel):
    wo_number: str = Field(..., min_length=1, max_length=64)
    title: str = Field(..., min_length=1, max_length=250)
    work_type: str = "corrective"
    priority: str = "medium"
    status: str = "open"
    asset_id: int
    vendor_id: Optional[int] = None
    assigned_to: str = "Mechanical Team"
    due_date: Optional[date] = None
    completed_at: Optional[datetime] = None
    estimated_hours: float = Field(default=2.0, ge=0.0)
    actual_hours: float = Field(default=0.0, ge=0.0)
    estimated_cost_usd: float = Field(default=0.0, ge=0.0)
    actual_cost_usd: float = Field(default=0.0, ge=0.0)
    description: str = ""
    completion_notes: str = ""


class WorkOrderCreate(WorkOrderBase):
    pass


class WorkOrderUpdate(BaseModel):
    title: Optional[str] = None
    work_type: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    vendor_id: Optional[int] = None
    assigned_to: Optional[str] = None
    due_date: Optional[date] = None
    completed_at: Optional[datetime] = None
    estimated_hours: Optional[float] = Field(default=None, ge=0.0)
    actual_hours: Optional[float] = Field(default=None, ge=0.0)
    estimated_cost_usd: Optional[float] = Field(default=None, ge=0.0)
    actual_cost_usd: Optional[float] = Field(default=None, ge=0.0)
    description: Optional[str] = None
    completion_notes: Optional[str] = None


class WorkOrderComplete(BaseModel):
    actual_hours: Optional[float] = Field(default=None, ge=0.0)
    actual_cost_usd: Optional[float] = Field(default=None, ge=0.0)
    completion_notes: str = ""


class WorkOrderOut(WorkOrderBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Purchase Orders ---
class PurchaseOrderBase(BaseModel):
    po_number: str = Field(..., min_length=1, max_length=64)
    vendor_id: int
    part_id: int
    quantity: int = Field(..., ge=1)
    unit_cost: float = Field(default=0.0, ge=0.0)
    status: str = "draft"
    expected_date: Optional[date] = None
    notes: str = ""


class PurchaseOrderCreate(PurchaseOrderBase):
    pass


class PurchaseOrderUpdate(BaseModel):
    vendor_id: Optional[int] = None
    part_id: Optional[int] = None
    quantity: Optional[int] = Field(default=None, ge=1)
    unit_cost: Optional[float] = Field(default=None, ge=0.0)
    status: Optional[str] = None
    expected_date: Optional[date] = None
    notes: Optional[str] = None


class PurchaseOrderOut(PurchaseOrderBase):
    id: int
    total_cost: float
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Activity Feed ---
class ActivityItem(BaseModel):
    id: int
    entity_type: str
    code: str
    title: str
    status: str
    priority_or_severity: str
    actor: str
    timestamp: datetime
    summary: str


# --- Safety Permits (LOTO & PTW) ---
class SafetyPermitBase(BaseModel):
    permit_number: str = Field(..., min_length=1, max_length=64)
    permit_type: str = Field(..., min_length=1, max_length=60)
    asset_id: int
    work_order_id: Optional[int] = None
    hazard_summary: str = ""
    isolation_points: str = ""
    issued_to: str = ""
    approved_by: str = "HSE Officer"
    status: str = "active"


class SafetyPermitCreate(SafetyPermitBase):
    pass


class SafetyPermitOut(SafetyPermitBase):
    id: int
    created_at: datetime
    cleared_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Reliability & Condition Monitoring Analytics ---
class AreaReliabilityOut(BaseModel):
    plant_area: str
    asset_count: int
    downtime_hours: float
    open_work_orders: int
    maintenance_cost: float
    availability_pct: float


class BadActorOut(BaseModel):
    asset_id: int
    tag_code: str
    name: str
    plant_area: str
    downtime_hours: float
    breakdown_count: int
    status: str


class TelemetryChannelOut(BaseModel):
    asset_id: int
    tag_code: str
    asset_name: str
    metric_name: str
    unit: str
    current_value: float
    warning_limit: float
    critical_limit: float
    status: str
    history: list[float]


class ReliabilityAnalyticsOut(BaseModel):
    area_breakdown: list[AreaReliabilityOut]
    bad_actors: list[BadActorOut]
    telemetry: list[TelemetryChannelOut]


# --- Authentication & User RBAC ---
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=64)
    password: str = Field(..., min_length=1, max_length=128)


class UserOut(BaseModel):
    id: int
    username: str
    full_name: str
    role: str
    department: str
    access_level: str = "operator"
    email: str = ""
    phone: str = ""
    allowed_portals: str = "databank,smts,tools,teka"
    permissions: str = "[]"
    is_active: bool = True
    last_login_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    username: str = Field(..., min_length=2, max_length=64)
    full_name: str = Field(..., min_length=1, max_length=150)
    role: str = Field(default="Maintenance Technician", max_length=100)
    department: str = Field(default="Plant Operations", max_length=120)
    access_level: str = Field(default="operator", max_length=30)
    email: str = Field(default="", max_length=150)
    phone: str = Field(default="", max_length=60)
    allowed_portals: str = Field(default="databank,smts,tools,teka", max_length=120)
    permissions: str = Field(default="[]")
    password: str = Field(..., min_length=4, max_length=128)
    is_active: bool = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    role: Optional[str] = Field(default=None, max_length=100)
    department: Optional[str] = Field(default=None, max_length=120)
    access_level: Optional[str] = Field(default=None, max_length=30)
    email: Optional[str] = Field(default=None, max_length=150)
    phone: Optional[str] = Field(default=None, max_length=60)
    allowed_portals: Optional[str] = Field(default=None, max_length=120)
    permissions: Optional[str] = None
    is_active: Optional[bool] = None


class AdminResetPasswordRequest(BaseModel):
    new_password: str = Field(..., min_length=4, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=4, max_length=128)


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    email: Optional[str] = Field(default=None, max_length=150)
    phone: Optional[str] = Field(default=None, max_length=60)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class SystemConfigOut(BaseModel):
    site_name: str = "Asahimas Data Bank"
    plant_name: str = "Asahimas Flat Glass — Cikampek Plant"
    announcement_banner: str = ""
    announcement_level: str = "info"
    maintenance_mode: bool = False
    enable_smts_portal: bool = True
    enable_tools_portal: bool = True
    enable_teka_portal: bool = True
    allow_self_registration: bool = False


class SystemSettingsUpdate(BaseModel):
    site_name: Optional[str] = None
    plant_name: Optional[str] = None
    announcement_banner: Optional[str] = None
    announcement_level: Optional[str] = None
    maintenance_mode: Optional[bool] = None
    enable_smts_portal: Optional[bool] = None
    enable_tools_portal: Optional[bool] = None
    enable_teka_portal: Optional[bool] = None
    allow_self_registration: Optional[bool] = None


class AuditLogOut(BaseModel):
    id: int
    actor_username: str
    actor_name: str
    action: str
    target: str
    details: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class AdminOverviewOut(BaseModel):
    db_engine: str
    total_users: int
    active_users: int
    admin_users: int
    counts: dict[str, int]
    backup_count: int
    latest_backup: Optional[dict[str, Any]] = None


class PurgeModuleRequest(BaseModel):
    target: str = Field(..., min_length=1, max_length=60)


# --- Shift Handovers ---
class HandoverBase(BaseModel):
    shift_code: str = Field(..., min_length=1, max_length=30)
    plant_area: str = Field(..., min_length=1, max_length=120)
    outgoing_lead: str = Field(..., min_length=1, max_length=120)
    incoming_lead: Optional[str] = ""
    summary: str = Field(..., min_length=1)
    critical_alerts: str = ""
    standby_equipment: str = ""
    status: str = "pending_ack"


class HandoverCreate(HandoverBase):
    pass


class HandoverAck(BaseModel):
    incoming_lead: Optional[str] = None


class HandoverOut(HandoverBase):
    id: int
    created_at: datetime
    acknowledged_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- AI Maintenance Query ---
class AIQueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)


class AIQueryResponse(BaseModel):
    query: str
    intent: str
    answer: str
    metrics: dict[str, Any]
    records: list[dict[str, Any]]


# --- Dashboard Summary ---
class DashboardSummary(BaseModel):
    total_assets: int
    operational_assets: int
    down_assets: int
    total_documents: int
    total_schedules: int
    overdue_schedules: int
    due_soon_schedules: int
    open_breakdowns: int
    total_breakdowns: int
    total_downtime_hours: float
    mttr_hours: float
    open_work_orders: int
    low_stock_parts: int
    active_vendors: int
    total_maintenance_cost: float
    pm_compliance_pct: float
