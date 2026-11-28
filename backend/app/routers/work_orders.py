from typing import Optional
from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, Vendor, WorkOrder, utcnow
from ..schemas import WorkOrderComplete, WorkOrderCreate, WorkOrderOut, WorkOrderUpdate

router = APIRouter(prefix="/api/work-orders", tags=["work-orders"])


@router.get("", response_model=list[WorkOrderOut])
def list_work_orders(
    q: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    priority: Optional[str] = Query(default=None),
    work_type: Optional[str] = Query(default=None),
    asset_id: Optional[int] = Query(default=None),
    vendor_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(WorkOrder)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                WorkOrder.wo_number.ilike(pattern),
                WorkOrder.title.ilike(pattern),
                WorkOrder.assigned_to.ilike(pattern),
                WorkOrder.description.ilike(pattern),
            )
        )
    if status_filter:
        query = query.filter(WorkOrder.status == status_filter)
    if priority:
        query = query.filter(WorkOrder.priority == priority)
    if work_type:
        query = query.filter(WorkOrder.work_type == work_type)
    if asset_id is not None:
        query = query.filter(WorkOrder.asset_id == asset_id)
    if vendor_id is not None:
        query = query.filter(WorkOrder.vendor_id == vendor_id)
    return query.order_by(WorkOrder.created_at.desc()).all()


@router.post("", response_model=WorkOrderOut, status_code=status.HTTP_201_CREATED)
def create_work_order(payload: WorkOrderCreate, db: Session = Depends(get_db)):
    if db.query(WorkOrder).filter(WorkOrder.wo_number == payload.wo_number).first():
        raise HTTPException(status_code=409, detail=f"Work order '{payload.wo_number}' already exists.")
    if not db.query(Asset).filter(Asset.id == payload.asset_id).first():
        raise HTTPException(status_code=404, detail="Linked asset not found.")
    if payload.vendor_id is not None and not db.query(Vendor).filter(Vendor.id == payload.vendor_id).first():
        raise HTTPException(status_code=404, detail="Linked vendor not found.")
    wo = WorkOrder(**payload.model_dump())
    if wo.status == "completed" and wo.completed_at is None:
        wo.completed_at = utcnow()
    db.add(wo)
    db.commit()
    db.refresh(wo)
    return wo


@router.get("/{wo_id}", response_model=WorkOrderOut)
def get_work_order(wo_id: int, db: Session = Depends(get_db)):
    wo = db.query(WorkOrder).filter(WorkOrder.id == wo_id).first()
    if not wo:
        raise HTTPException(status_code=404, detail="Work order not found.")
    return wo


@router.patch("/{wo_id}", response_model=WorkOrderOut)
def update_work_order(wo_id: int, payload: WorkOrderUpdate, db: Session = Depends(get_db)):
    wo = db.query(WorkOrder).filter(WorkOrder.id == wo_id).first()
    if not wo:
        raise HTTPException(status_code=404, detail="Work order not found.")
    updates = payload.model_dump(exclude_unset=True)
    if updates.get("vendor_id") is not None and not db.query(Vendor).filter(Vendor.id == updates["vendor_id"]).first():
        raise HTTPException(status_code=404, detail="Linked vendor not found.")
    for field, value in updates.items():
        setattr(wo, field, value)
    if wo.status == "completed" and wo.completed_at is None:
        wo.completed_at = utcnow()
    db.commit()
    db.refresh(wo)
    return wo


@router.post("/{wo_id}/complete", response_model=WorkOrderOut)
def complete_work_order(
    wo_id: int,
    payload: Optional[WorkOrderComplete] = Body(default=None),
    db: Session = Depends(get_db),
):
    """Mark a work order completed and record actual hours/costs."""
    wo = db.query(WorkOrder).filter(WorkOrder.id == wo_id).first()
    if not wo:
        raise HTTPException(status_code=404, detail="Work order not found.")
    wo.status = "completed"
    wo.completed_at = utcnow()
    if payload is not None:
        if payload.actual_hours is not None:
            wo.actual_hours = payload.actual_hours
        if payload.actual_cost_usd is not None:
            wo.actual_cost_usd = payload.actual_cost_usd
        if payload.completion_notes:
            wo.completion_notes = payload.completion_notes
    db.commit()
    db.refresh(wo)
    return wo


@router.delete("/{wo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_work_order(wo_id: int, db: Session = Depends(get_db)):
    wo = db.query(WorkOrder).filter(WorkOrder.id == wo_id).first()
    if not wo:
        raise HTTPException(status_code=404, detail="Work order not found.")
    db.delete(wo)
    db.commit()
