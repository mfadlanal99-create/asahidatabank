from datetime import datetime, date, timezone
from sqlalchemy import Boolean, Column, Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Asset(Base):
    """Plant equipment / asset registry item."""

    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    tag_code = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)
    plant_area = Column(String(120), nullable=False, index=True)
    production_line = Column(String(120), nullable=False)
    category = Column(String(100), nullable=False, index=True)
    manufacturer = Column(String(120), default="")
    model_number = Column(String(120), default="")
    serial_number = Column(String(120), default="")
    criticality = Column(String(20), nullable=False, default="medium")  # critical, high, medium, low
    status = Column(String(30), nullable=False, default="operational")  # operational, maintenance, down, standby
    install_date = Column(Date, nullable=True)
    specs = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    documents = relationship("Document", back_populates="asset", cascade="all, delete-orphan")
    schedules = relationship("MaintenanceSchedule", back_populates="asset", cascade="all, delete-orphan")
    breakdowns = relationship("BreakdownLog", back_populates="asset", cascade="all, delete-orphan")
    work_orders = relationship("WorkOrder", back_populates="asset", cascade="all, delete-orphan")
    parts = relationship("SparePart", back_populates="asset")
    permits = relationship("SafetyPermit", back_populates="asset", cascade="all, delete-orphan")


class Document(Base):
    """Technical document stored in the Maintenance Document Vault."""

    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    doc_number = Column(String(64), unique=True, nullable=False, index=True)
    title = Column(String(250), nullable=False)
    category = Column(String(80), nullable=False, index=True)  # Manual, P&ID, SOP, Drawing, Inspection, Certificate
    version = Column(String(30), nullable=False, default="1.0")
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="SET NULL"), nullable=True)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=False, default=0)
    mime_type = Column(String(120), default="application/octet-stream")
    uploaded_by = Column(String(120), default="Maintenance Engineering")
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    asset = relationship("Asset", back_populates="documents")


class MaintenanceSchedule(Base):
    """Preventive, predictive, or calibration maintenance schedule."""

    __tablename__ = "maintenance_schedules"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    maintenance_type = Column(String(50), nullable=False, default="PM")  # PM, PdM, Calibration, Overhaul
    frequency_days = Column(Integer, nullable=False, default=30)
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    assigned_team = Column(String(120), default="Mechanical Team")
    priority = Column(String(20), nullable=False, default="medium")  # critical, high, medium, low
    last_completed_date = Column(Date, nullable=True)
    next_due_date = Column(Date, nullable=False, index=True)
    status = Column(String(30), nullable=False, default="scheduled")  # scheduled, in_progress, completed, overdue
    checklist = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    asset = relationship("Asset", back_populates="schedules")


class BreakdownLog(Base):
    """Equipment breakdown and incident history with RCA and downtime."""

    __tablename__ = "breakdown_logs"

    id = Column(Integer, primary_key=True, index=True)
    incident_code = Column(String(64), unique=True, nullable=False, index=True)
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(250), nullable=False)
    severity = Column(String(20), nullable=False, default="major")  # critical, major, minor
    status = Column(String(30), nullable=False, default="open")  # open, investigating, resolved
    occurred_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    downtime_hours = Column(Float, nullable=False, default=0.0)
    symptoms = Column(Text, default="")
    root_cause = Column(Text, default="")
    corrective_action = Column(Text, default="")
    parts_replaced = Column(Text, default="")
    reported_by = Column(String(120), default="Shift Operator")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    asset = relationship("Asset", back_populates="breakdowns")


class Vendor(Base):
    """External vendor, OEM, or maintenance contractor in the CRM."""

    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    vendor_code = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False, index=True)
    specialty = Column(String(200), default="")
    contact_person = Column(String(120), default="")
    email = Column(String(150), default="")
    phone = Column(String(64), default="")
    address = Column(Text, default="")
    contract_status = Column(String(30), nullable=False, default="active", index=True)  # active, pending, expired, blacklisted
    sla_response_hours = Column(Integer, nullable=False, default=24)
    rating = Column(Float, nullable=False, default=4.5)
    contract_expiry = Column(Date, nullable=True)
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    parts = relationship("SparePart", back_populates="vendor")
    work_orders = relationship("WorkOrder", back_populates="vendor")
    purchase_orders = relationship("PurchaseOrder", back_populates="vendor")


class SparePart(Base):
    """Critical spare part and consumable inventory item."""

    __tablename__ = "spare_parts"

    id = Column(Integer, primary_key=True, index=True)
    part_number = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False, index=True)
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="SET NULL"), nullable=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id", ondelete="SET NULL"), nullable=True)
    warehouse_location = Column(String(120), default="Main Warehouse A")
    quantity_on_hand = Column(Integer, nullable=False, default=0)
    reorder_point = Column(Integer, nullable=False, default=2)
    unit = Column(String(30), nullable=False, default="pcs")
    unit_cost_usd = Column(Float, nullable=False, default=0.0)
    lead_time_days = Column(Integer, nullable=False, default=14)
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    asset = relationship("Asset", back_populates="parts")
    vendor = relationship("Vendor", back_populates="parts")
    purchase_orders = relationship("PurchaseOrder", back_populates="part")


class WorkOrder(Base):
    """CMMS maintenance work order for preventive, corrective, or emergency work."""

    __tablename__ = "work_orders"

    id = Column(Integer, primary_key=True, index=True)
    wo_number = Column(String(64), unique=True, nullable=False, index=True)
    title = Column(String(250), nullable=False)
    work_type = Column(String(40), nullable=False, default="corrective")  # preventive, corrective, predictive, emergency, calibration
    priority = Column(String(20), nullable=False, default="medium")  # critical, high, medium, low
    status = Column(String(30), nullable=False, default="open", index=True)  # open, assigned, in_progress, on_hold, completed, cancelled
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    vendor_id = Column(Integer, ForeignKey("vendors.id", ondelete="SET NULL"), nullable=True)
    assigned_to = Column(String(120), default="Mechanical Team")
    due_date = Column(Date, nullable=True, index=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    estimated_hours = Column(Float, nullable=False, default=2.0)
    actual_hours = Column(Float, nullable=False, default=0.0)
    estimated_cost_usd = Column(Float, nullable=False, default=0.0)
    actual_cost_usd = Column(Float, nullable=False, default=0.0)
    description = Column(Text, default="")
    completion_notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    asset = relationship("Asset", back_populates="work_orders")
    vendor = relationship("Vendor", back_populates="work_orders")


class PurchaseOrder(Base):
    """MRO spare parts procurement purchase order."""

    __tablename__ = "purchase_orders"

    id = Column(Integer, primary_key=True, index=True)
    po_number = Column(String(64), unique=True, nullable=False, index=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id", ondelete="RESTRICT"), nullable=False)
    part_id = Column(Integer, ForeignKey("spare_parts.id", ondelete="RESTRICT"), nullable=False)
    quantity = Column(Integer, nullable=False, default=1)
    unit_cost = Column(Float, nullable=False, default=0.0)
    total_cost = Column(Float, nullable=False, default=0.0)
    status = Column(String(30), nullable=False, default="draft", index=True)  # draft, ordered, received
    expected_date = Column(Date, nullable=True)
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    vendor = relationship("Vendor", back_populates="purchase_orders")
    part = relationship("SparePart", back_populates="purchase_orders")


class SafetyPermit(Base):
    """LOTO and Permit-to-Work (PTW) safety isolation record."""

    __tablename__ = "safety_permits"

    id = Column(Integer, primary_key=True, index=True)
    permit_number = Column(String(64), unique=True, nullable=False, index=True)
    permit_type = Column(String(60), nullable=False, index=True)  # Hot Work, Electrical LOTO, Confined Space, High Pressure
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    work_order_id = Column(Integer, ForeignKey("work_orders.id", ondelete="SET NULL"), nullable=True)
    hazard_summary = Column(Text, default="")
    isolation_points = Column(Text, default="")
    issued_to = Column(String(120), default="")
    approved_by = Column(String(120), default="HSE Officer")
    status = Column(String(30), nullable=False, default="active", index=True)  # active, cleared, expired
    created_at = Column(DateTime(timezone=True), default=utcnow)
    cleared_at = Column(DateTime(timezone=True), nullable=True)

    asset = relationship("Asset", back_populates="permits")
    work_order = relationship("WorkOrder")


class User(Base):
    """Plant user account for authentication, RBAC, and portal permissions."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, nullable=False, index=True)
    full_name = Column(String(150), nullable=False)
    role = Column(String(100), nullable=False)
    department = Column(String(120), nullable=False)
    access_level = Column(String(30), nullable=False, default="operator", index=True)  # admin, manager, engineer, operator, viewer
    email = Column(String(150), nullable=False, default="")
    phone = Column(String(60), nullable=False, default="")
    allowed_portals = Column(String(120), nullable=False, default="databank,smts,tools,teka")
    permissions = Column(Text, nullable=False, default="[]")
    password_hash = Column(String(256), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    last_login_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class SystemSetting(Base):
    """Global website & platform configuration controlled by Admin."""

    __tablename__ = "system_settings"

    key = Column(String(80), primary_key=True)
    value = Column(Text, nullable=False, default="")
    updated_by = Column(String(120), nullable=False, default="System")
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class AuditLog(Base):
    """Immutable audit log of admin, user, and system control events."""

    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_username = Column(String(64), nullable=False, index=True)
    actor_name = Column(String(150), nullable=False)
    action = Column(String(64), nullable=False, index=True)
    target = Column(String(150), nullable=False, default="")
    details = Column(Text, nullable=False, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow, index=True)


class ShiftHandover(Base):
    """Daily shift-to-shift maintenance handover logbook entry."""

    __tablename__ = "shift_handovers"

    id = Column(Integer, primary_key=True, index=True)
    shift_code = Column(String(30), nullable=False, index=True)  # Shift A, Shift B, Shift C
    plant_area = Column(String(120), nullable=False, index=True)
    outgoing_lead = Column(String(120), nullable=False)
    incoming_lead = Column(String(120), nullable=True, default="")
    summary = Column(Text, nullable=False, default="")
    critical_alerts = Column(Text, default="")
    standby_equipment = Column(Text, default="")
    status = Column(String(30), nullable=False, default="pending_ack", index=True)  # pending_ack, acknowledged
    created_at = Column(DateTime(timezone=True), default=utcnow)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
