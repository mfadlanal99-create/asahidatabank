import re
from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, BreakdownLog, MaintenanceSchedule, SparePart, Vendor, WorkOrder
from ..schemas import AIQueryRequest, AIQueryResponse

router = APIRouter(prefix="/api/ai", tags=["ai"])


def _compute_live_metrics(db: Session) -> dict:
    today = date.today()
    total_schedules = db.query(MaintenanceSchedule).count()
    overdue_schedules = (
        db.query(MaintenanceSchedule)
        .filter(MaintenanceSchedule.status != "completed", MaintenanceSchedule.next_due_date < today)
        .count()
    )
    pm_compliance_pct = (
        round(((total_schedules - overdue_schedules) / total_schedules) * 100.0, 1)
        if total_schedules > 0
        else 100.0
    )

    total_breakdowns = db.query(BreakdownLog).count()
    open_breakdowns = db.query(BreakdownLog).filter(BreakdownLog.status != "resolved").count()
    total_downtime = db.query(func.coalesce(func.sum(BreakdownLog.downtime_hours), 0.0)).scalar() or 0.0
    mttr_hours = round(float(total_downtime) / total_breakdowns, 2) if total_breakdowns > 0 else 0.0

    open_work_orders = (
        db.query(WorkOrder).filter(WorkOrder.status.notin_(["completed", "cancelled"])).count()
    )
    low_stock_parts = (
        db.query(SparePart).filter(SparePart.quantity_on_hand <= SparePart.reorder_point).count()
    )
    active_vendors = db.query(Vendor).filter(Vendor.contract_status == "active").count()
    total_maintenance_cost = round(
        float(db.query(func.coalesce(func.sum(WorkOrder.actual_cost_usd), 0.0)).scalar() or 0.0),
        2,
    )
    down_assets = db.query(Asset).filter(Asset.status == "down").count()

    return {
        "overdue_schedules": overdue_schedules,
        "pm_compliance_pct": pm_compliance_pct,
        "open_work_orders": open_work_orders,
        "low_stock_parts": low_stock_parts,
        "down_assets": down_assets,
        "open_breakdowns": open_breakdowns,
        "mttr_hours": mttr_hours,
        "active_vendors": active_vendors,
        "total_maintenance_cost": total_maintenance_cost,
    }


@router.post("/query", response_model=AIQueryResponse)
def query_maintenance_ai(payload: AIQueryRequest, db: Session = Depends(get_db)):
    """Search and aggregate live CMMS/CRM data to answer natural-language maintenance queries."""
    raw_query = payload.query.strip()
    q = raw_query.lower()
    today = date.today()
    metrics = _compute_live_metrics(db)
    records: list[dict] = []

    if any(k in q for k in ("overdue", "pm", "schedule", "preventive", "calibration", "compliance")):
        intent = "overdue_pm"
        overdue_items = (
            db.query(MaintenanceSchedule)
            .filter(MaintenanceSchedule.status != "completed", MaintenanceSchedule.next_due_date < today)
            .order_by(MaintenanceSchedule.next_due_date.asc())
            .all()
        )
        for s in overdue_items:
            records.append(
                {
                    "type": "schedule",
                    "id": s.id,
                    "code": f"PM-{s.id:03d}",
                    "title": s.title,
                    "status": "overdue",
                    "details": f"{s.maintenance_type} | Due {s.next_due_date} | Team: {s.assigned_team}",
                }
            )
        if overdue_items:
            titles = ", ".join(s.title for s in overdue_items[:3])
            answer = (
                f"There are {len(overdue_items)} overdue maintenance schedule(s) "
                f"(PM compliance: {metrics['pm_compliance_pct']}%). "
                f"Priority overdue item(s): {titles}."
            )
        else:
            answer = f"All preventive maintenance schedules are on track (PM compliance: {metrics['pm_compliance_pct']}%)."

    elif any(k in q for k in ("work order", "wo", "open wo", "backlog", "repair")):
        intent = "open_work_orders"
        open_wos = (
            db.query(WorkOrder)
            .filter(WorkOrder.status.notin_(["completed", "cancelled"]))
            .order_by(WorkOrder.due_date.asc())
            .all()
        )
        for wo in open_wos:
            records.append(
                {
                    "type": "work_order",
                    "id": wo.id,
                    "code": wo.wo_number,
                    "title": wo.title,
                    "status": wo.status,
                    "details": f"Priority: {wo.priority} | Assigned: {wo.assigned_to} | Due: {wo.due_date}",
                }
            )
        if open_wos:
            top = ", ".join(f"{w.wo_number} ({w.priority})" for w in open_wos[:3])
            answer = f"There are {len(open_wos)} open work order(s) in the CMMS queue: {top}."
        else:
            answer = "There are currently no open work orders."

    elif any(k in q for k in ("part", "stock", "spare", "inventory", "reorder", "warehouse")):
        intent = "low_stock_parts"
        low_parts = (
            db.query(SparePart)
            .filter(SparePart.quantity_on_hand <= SparePart.reorder_point)
            .order_by(SparePart.quantity_on_hand.asc())
            .all()
        )
        for p in low_parts:
            records.append(
                {
                    "type": "spare_part",
                    "id": p.id,
                    "code": p.part_number,
                    "title": p.name,
                    "status": "low_stock",
                    "details": f"On hand: {p.quantity_on_hand} {p.unit} (Reorder <= {p.reorder_point}) | {p.warehouse_location}",
                }
            )
        if low_parts:
            names = ", ".join(f"{p.part_number} ({p.quantity_on_hand}/{p.reorder_point})" for p in low_parts[:3])
            answer = f"{len(low_parts)} spare part(s) are at or below reorder point: {names}."
        else:
            answer = "All spare parts inventory levels are above their reorder points."

    elif any(k in q for k in ("mttr", "breakdown", "downtime", "incident", "failure", "cost", "spend")):
        intent = "mttr_breakdowns"
        breakdowns = db.query(BreakdownLog).order_by(BreakdownLog.occurred_at.desc()).limit(5).all()
        for b in breakdowns:
            records.append(
                {
                    "type": "breakdown",
                    "id": b.id,
                    "code": b.incident_code,
                    "title": b.title,
                    "status": b.status,
                    "details": f"Severity: {b.severity} | Downtime: {b.downtime_hours}h",
                }
            )
        answer = (
            f"Current MTTR is {metrics['mttr_hours']} hours with {metrics['open_breakdowns']} open breakdown(s). "
            f"Total recorded maintenance spend is ${metrics['total_maintenance_cost']:,.2f}."
        )

    elif re.search(r"\b(down|critical|assets?|equipment|offline)\b", q):
        intent = "down_critical_assets"
        matched_assets = (
            db.query(Asset)
            .filter(or_(Asset.status != "operational", Asset.criticality == "critical"))
            .order_by(Asset.tag_code.asc())
            .all()
        )
        for a in matched_assets:
            records.append(
                {
                    "type": "asset",
                    "id": a.id,
                    "code": a.tag_code,
                    "title": a.name,
                    "status": a.status,
                    "details": f"Criticality: {a.criticality} | Area: {a.plant_area}",
                }
            )
        down_count = sum(1 for a in matched_assets if a.status == "down")
        answer = (
            f"Found {len(matched_assets)} down or critical asset(s) ({down_count} currently down). "
            + (
                "Attention needed on: " + ", ".join(f"{a.tag_code} [{a.status}]" for a in matched_assets[:4])
                if matched_assets
                else "All critical assets are operational."
            )
        )

    elif any(k in q for k in ("vendor", "contractor", "supplier", "sla", "crm")):
        intent = "vendors"
        vendors = db.query(Vendor).order_by(Vendor.rating.desc()).all()
        for v in vendors:
            records.append(
                {
                    "type": "vendor",
                    "id": v.id,
                    "code": v.vendor_code,
                    "title": v.name,
                    "status": v.contract_status,
                    "details": f"{v.category} | SLA: {v.sla_response_hours}h | Rating: {v.rating}",
                }
            )
        answer = (
            f"There are {metrics['active_vendors']} active vendor/contractor(s) out of {len(vendors)} total in the CRM."
        )

    else:
        intent = "general_overview"
        pattern = f"%{raw_query}%"
        for a in db.query(Asset).filter(or_(Asset.tag_code.ilike(pattern), Asset.name.ilike(pattern))).limit(3).all():
            records.append(
                {
                    "type": "asset",
                    "id": a.id,
                    "code": a.tag_code,
                    "title": a.name,
                    "status": a.status,
                    "details": f"{a.plant_area} | Criticality: {a.criticality}",
                }
            )
        for wo in db.query(WorkOrder).filter(or_(WorkOrder.wo_number.ilike(pattern), WorkOrder.title.ilike(pattern))).limit(3).all():
            records.append(
                {
                    "type": "work_order",
                    "id": wo.id,
                    "code": wo.wo_number,
                    "title": wo.title,
                    "status": wo.status,
                    "details": f"Priority: {wo.priority} | Assigned: {wo.assigned_to}",
                }
            )
        for p in db.query(SparePart).filter(or_(SparePart.part_number.ilike(pattern), SparePart.name.ilike(pattern))).limit(3).all():
            records.append(
                {
                    "type": "spare_part",
                    "id": p.id,
                    "code": p.part_number,
                    "title": p.name,
                    "status": "low_stock" if p.quantity_on_hand <= p.reorder_point else "in_stock",
                    "details": f"Qty: {p.quantity_on_hand} {p.unit}",
                }
            )
        answer = (
            f"Plant overview: {metrics['down_assets']} down asset(s), "
            f"{metrics['open_work_orders']} open work order(s), "
            f"{metrics['overdue_schedules']} overdue PM(s) ({metrics['pm_compliance_pct']}% compliance), "
            f"{metrics['low_stock_parts']} low-stock part(s), "
            f"MTTR {metrics['mttr_hours']}h, and ${metrics['total_maintenance_cost']:,.2f} maintenance cost."
        )

    return AIQueryResponse(
        query=raw_query,
        intent=intent,
        answer=answer,
        metrics=metrics,
        records=records,
    )
