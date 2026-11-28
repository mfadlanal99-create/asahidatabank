import csv
import io
from typing import Iterable
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, BreakdownLog, SparePart, WorkOrder

router = APIRouter(prefix="/api/export", tags=["export"])


def _csv_response(filename: str, headers: list[str], rows: Iterable[list[object]]) -> StreamingResponse:
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(headers)
    for row in rows:
        writer.writerow(row)
    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/assets")
def export_assets_csv(db: Session = Depends(get_db)):
    assets = db.query(Asset).order_by(Asset.tag_code.asc()).all()
    headers = [
        "id",
        "tag_code",
        "name",
        "plant_area",
        "production_line",
        "category",
        "manufacturer",
        "model_number",
        "serial_number",
        "criticality",
        "status",
        "install_date",
        "specs",
    ]
    rows = [
        [
            a.id,
            a.tag_code,
            a.name,
            a.plant_area,
            a.production_line,
            a.category,
            a.manufacturer,
            a.model_number,
            a.serial_number,
            a.criticality,
            a.status,
            a.install_date.isoformat() if a.install_date else "",
            a.specs,
        ]
        for a in assets
    ]
    return _csv_response("asahimas_assets.csv", headers, rows)


@router.get("/work-orders")
def export_work_orders_csv(db: Session = Depends(get_db)):
    work_orders = db.query(WorkOrder).order_by(WorkOrder.created_at.desc()).all()
    headers = [
        "id",
        "wo_number",
        "title",
        "work_type",
        "priority",
        "status",
        "asset_id",
        "vendor_id",
        "assigned_to",
        "due_date",
        "estimated_hours",
        "actual_hours",
        "estimated_cost_usd",
        "actual_cost_usd",
    ]
    rows = [
        [
            w.id,
            w.wo_number,
            w.title,
            w.work_type,
            w.priority,
            w.status,
            w.asset_id,
            w.vendor_id or "",
            w.assigned_to,
            w.due_date.isoformat() if w.due_date else "",
            w.estimated_hours,
            w.actual_hours,
            w.estimated_cost_usd,
            w.actual_cost_usd,
        ]
        for w in work_orders
    ]
    return _csv_response("asahimas_work_orders.csv", headers, rows)


@router.get("/parts")
def export_parts_csv(db: Session = Depends(get_db)):
    parts = db.query(SparePart).order_by(SparePart.part_number.asc()).all()
    headers = [
        "id",
        "part_number",
        "name",
        "category",
        "warehouse_location",
        "quantity_on_hand",
        "reorder_point",
        "unit",
        "unit_cost_usd",
        "lead_time_days",
    ]
    rows = [
        [
            p.id,
            p.part_number,
            p.name,
            p.category,
            p.warehouse_location,
            p.quantity_on_hand,
            p.reorder_point,
            p.unit,
            p.unit_cost_usd,
            p.lead_time_days,
        ]
        for p in parts
    ]
    return _csv_response("asahimas_spare_parts.csv", headers, rows)


@router.get("/breakdowns")
def export_breakdowns_csv(db: Session = Depends(get_db)):
    breakdowns = db.query(BreakdownLog).order_by(BreakdownLog.occurred_at.desc()).all()
    headers = [
        "id",
        "incident_code",
        "asset_id",
        "title",
        "severity",
        "status",
        "occurred_at",
        "resolved_at",
        "downtime_hours",
        "root_cause",
        "corrective_action",
        "reported_by",
    ]
    rows = [
        [
            b.id,
            b.incident_code,
            b.asset_id,
            b.title,
            b.severity,
            b.status,
            b.occurred_at.isoformat() if b.occurred_at else "",
            b.resolved_at.isoformat() if b.resolved_at else "",
            b.downtime_hours,
            b.root_cause,
            b.corrective_action,
            b.reported_by,
        ]
        for b in breakdowns
    ]
    return _csv_response("asahimas_breakdowns.csv", headers, rows)
