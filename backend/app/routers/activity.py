from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import BreakdownLog, MaintenanceSchedule, PurchaseOrder, WorkOrder
from ..schemas import ActivityItem

router = APIRouter(prefix="/api/activity", tags=["activity"])


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


@router.get("", response_model=list[ActivityItem])
def list_activity(
    limit: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Unified chronological Mission Control feed across CMMS & procurement entities."""
    items: list[ActivityItem] = []

    for wo in db.query(WorkOrder).order_by(WorkOrder.created_at.desc()).limit(limit).all():
        ts = _as_utc(wo.completed_at or wo.created_at)
        items.append(
            ActivityItem(
                id=wo.id,
                entity_type="work_order",
                code=wo.wo_number,
                title=wo.title,
                status=wo.status,
                priority_or_severity=wo.priority,
                actor=wo.assigned_to or "Mechanical Team",
                timestamp=ts,
                summary=f"{wo.work_type.title()} work order ({wo.status}) • Est. {wo.estimated_hours}h",
            )
        )

    for bd in db.query(BreakdownLog).order_by(BreakdownLog.occurred_at.desc()).limit(limit).all():
        ts = _as_utc(bd.resolved_at or bd.occurred_at)
        items.append(
            ActivityItem(
                id=bd.id,
                entity_type="breakdown",
                code=bd.incident_code,
                title=bd.title,
                status=bd.status,
                priority_or_severity=bd.severity,
                actor=bd.reported_by or "Shift Operator",
                timestamp=ts,
                summary=f"Severity: {bd.severity} • Downtime: {bd.downtime_hours}h",
            )
        )

    for po in db.query(PurchaseOrder).order_by(PurchaseOrder.created_at.desc()).limit(limit).all():
        ts = _as_utc(po.created_at)
        items.append(
            ActivityItem(
                id=po.id,
                entity_type="purchase_order",
                code=po.po_number,
                title=f"PO {po.po_number} ({po.quantity} units)",
                status=po.status,
                priority_or_severity="high" if po.status == "ordered" else "medium",
                actor="Procurement",
                timestamp=ts,
                summary=f"Total ${po.total_cost:,.2f} • Status: {po.status}",
            )
        )

    for sched in db.query(MaintenanceSchedule).order_by(MaintenanceSchedule.created_at.desc()).limit(limit).all():
        ts = _as_utc(sched.created_at)
        items.append(
            ActivityItem(
                id=sched.id,
                entity_type="schedule",
                code=f"PM-{sched.id:03d}",
                title=sched.title,
                status=sched.status,
                priority_or_severity=sched.priority,
                actor=sched.assigned_team or "Reliability Team",
                timestamp=ts,
                summary=f"{sched.maintenance_type} every {sched.frequency_days}d • Next due {sched.next_due_date}",
            )
        )

    items.sort(key=lambda item: item.timestamp, reverse=True)
    return items[:limit]
