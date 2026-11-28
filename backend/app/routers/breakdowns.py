from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, BreakdownLog
from ..schemas import BreakdownCreate, BreakdownOut, BreakdownUpdate

router = APIRouter(prefix="/api/breakdowns", tags=["breakdowns"])


@router.get("", response_model=list[BreakdownOut])
def list_breakdowns(
    q: Optional[str] = Query(default=None),
    severity: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    asset_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(BreakdownLog)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                BreakdownLog.incident_code.ilike(pattern),
                BreakdownLog.title.ilike(pattern),
                BreakdownLog.symptoms.ilike(pattern),
                BreakdownLog.root_cause.ilike(pattern),
            )
        )
    if severity:
        query = query.filter(BreakdownLog.severity == severity)
    if status_filter:
        query = query.filter(BreakdownLog.status == status_filter)
    if asset_id is not None:
        query = query.filter(BreakdownLog.asset_id == asset_id)
    return query.order_by(BreakdownLog.occurred_at.desc()).all()


@router.post("", response_model=BreakdownOut, status_code=status.HTTP_201_CREATED)
def create_breakdown(payload: BreakdownCreate, db: Session = Depends(get_db)):
    if db.query(BreakdownLog).filter(BreakdownLog.incident_code == payload.incident_code).first():
        raise HTTPException(status_code=409, detail=f"Incident '{payload.incident_code}' already exists.")
    if not db.query(Asset).filter(Asset.id == payload.asset_id).first():
        raise HTTPException(status_code=404, detail="Linked asset not found.")
    log = BreakdownLog(**payload.model_dump())
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


@router.patch("/{breakdown_id}", response_model=BreakdownOut)
def update_breakdown(breakdown_id: int, payload: BreakdownUpdate, db: Session = Depends(get_db)):
    log = db.query(BreakdownLog).filter(BreakdownLog.id == breakdown_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Breakdown record not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


@router.delete("/{breakdown_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_breakdown(breakdown_id: int, db: Session = Depends(get_db)):
    log = db.query(BreakdownLog).filter(BreakdownLog.id == breakdown_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Breakdown record not found.")
    db.delete(log)
    db.commit()
