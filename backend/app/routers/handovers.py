from typing import Optional
from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ShiftHandover, utcnow
from ..schemas import HandoverAck, HandoverCreate, HandoverOut

router = APIRouter(prefix="/api/handovers", tags=["handovers"])


@router.get("", response_model=list[HandoverOut])
def list_handovers(
    shift_code: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
):
    query = db.query(ShiftHandover)
    if shift_code:
        query = query.filter(ShiftHandover.shift_code == shift_code)
    if status_filter:
        query = query.filter(ShiftHandover.status == status_filter)
    return query.order_by(ShiftHandover.created_at.desc()).all()


@router.post("", response_model=HandoverOut, status_code=status.HTTP_201_CREATED)
def create_handover(payload: HandoverCreate, db: Session = Depends(get_db)):
    handover = ShiftHandover(**payload.model_dump())
    if handover.status == "acknowledged" and handover.acknowledged_at is None:
        handover.acknowledged_at = utcnow()
    db.add(handover)
    db.commit()
    db.refresh(handover)
    return handover


@router.post("/{handover_id}/acknowledge", response_model=HandoverOut)
def acknowledge_handover(
    handover_id: int,
    payload: Optional[HandoverAck] = Body(default=None),
    db: Session = Depends(get_db),
):
    """Acknowledge a pending shift handover and record incoming shift lead."""
    handover = db.query(ShiftHandover).filter(ShiftHandover.id == handover_id).first()
    if not handover:
        raise HTTPException(status_code=404, detail="Shift handover not found.")
    if handover.status == "acknowledged":
        raise HTTPException(status_code=400, detail="Shift handover is already acknowledged.")
    if payload is not None and payload.incoming_lead:
        handover.incoming_lead = payload.incoming_lead
    handover.status = "acknowledged"
    handover.acknowledged_at = utcnow()
    db.commit()
    db.refresh(handover)
    return handover


@router.delete("/{handover_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_handover(handover_id: int, db: Session = Depends(get_db)):
    handover = db.query(ShiftHandover).filter(ShiftHandover.id == handover_id).first()
    if not handover:
        raise HTTPException(status_code=404, detail="Shift handover not found.")
    db.delete(handover)
    db.commit()
