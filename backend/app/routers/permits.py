from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, SafetyPermit, WorkOrder, utcnow
from ..schemas import SafetyPermitCreate, SafetyPermitOut

router = APIRouter(prefix="/api/permits", tags=["permits"])


@router.get("", response_model=list[SafetyPermitOut])
def list_permits(
    q: Optional[str] = Query(default=None),
    permit_type: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    asset_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(SafetyPermit)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                SafetyPermit.permit_number.ilike(pattern),
                SafetyPermit.hazard_summary.ilike(pattern),
                SafetyPermit.isolation_points.ilike(pattern),
                SafetyPermit.issued_to.ilike(pattern),
            )
        )
    if permit_type:
        query = query.filter(SafetyPermit.permit_type == permit_type)
    if status_filter:
        query = query.filter(SafetyPermit.status == status_filter)
    if asset_id is not None:
        query = query.filter(SafetyPermit.asset_id == asset_id)
    return query.order_by(SafetyPermit.created_at.desc()).all()


@router.post("", response_model=SafetyPermitOut, status_code=status.HTTP_201_CREATED)
def create_permit(payload: SafetyPermitCreate, db: Session = Depends(get_db)):
    if db.query(SafetyPermit).filter(SafetyPermit.permit_number == payload.permit_number).first():
        raise HTTPException(status_code=409, detail=f"Permit '{payload.permit_number}' already exists.")
    if not db.query(Asset).filter(Asset.id == payload.asset_id).first():
        raise HTTPException(status_code=404, detail="Linked asset not found.")
    if payload.work_order_id is not None and not db.query(WorkOrder).filter(WorkOrder.id == payload.work_order_id).first():
        raise HTTPException(status_code=404, detail="Linked work order not found.")
    permit = SafetyPermit(**payload.model_dump())
    if permit.status == "cleared" and permit.cleared_at is None:
        permit.cleared_at = utcnow()
    db.add(permit)
    db.commit()
    db.refresh(permit)
    return permit


@router.post("/{permit_id}/clear", response_model=SafetyPermitOut)
def clear_permit(permit_id: int, db: Session = Depends(get_db)):
    """Clear an active LOTO / Permit-to-Work isolation."""
    permit = db.query(SafetyPermit).filter(SafetyPermit.id == permit_id).first()
    if not permit:
        raise HTTPException(status_code=404, detail="Safety permit not found.")
    if permit.status == "cleared":
        raise HTTPException(status_code=400, detail="Safety permit is already cleared.")
    permit.status = "cleared"
    permit.cleared_at = utcnow()
    db.commit()
    db.refresh(permit)
    return permit


@router.delete("/{permit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_permit(permit_id: int, db: Session = Depends(get_db)):
    permit = db.query(SafetyPermit).filter(SafetyPermit.id == permit_id).first()
    if not permit:
        raise HTTPException(status_code=404, detail="Safety permit not found.")
    db.delete(permit)
    db.commit()
