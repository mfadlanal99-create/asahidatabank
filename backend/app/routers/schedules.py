from datetime import date, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, MaintenanceSchedule
from ..schemas import ScheduleCreate, ScheduleOut, ScheduleUpdate

router = APIRouter(prefix="/api/schedules", tags=["schedules"])


def _sync_overdue_status(schedule: MaintenanceSchedule) -> None:
    if schedule.status not in ("completed",) and schedule.next_due_date < date.today():
        schedule.status = "overdue"


@router.get("", response_model=list[ScheduleOut])
def list_schedules(
    maintenance_type: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    asset_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(MaintenanceSchedule)
    if maintenance_type:
        query = query.filter(MaintenanceSchedule.maintenance_type == maintenance_type)
    if asset_id is not None:
        query = query.filter(MaintenanceSchedule.asset_id == asset_id)

    schedules = query.order_by(MaintenanceSchedule.next_due_date.asc()).all()
    for item in schedules:
        _sync_overdue_status(item)

    if status_filter:
        schedules = [s for s in schedules if s.status == status_filter]
    return schedules


@router.post("", response_model=ScheduleOut, status_code=status.HTTP_201_CREATED)
def create_schedule(payload: ScheduleCreate, db: Session = Depends(get_db)):
    if not db.query(Asset).filter(Asset.id == payload.asset_id).first():
        raise HTTPException(status_code=404, detail="Linked asset not found.")
    schedule = MaintenanceSchedule(**payload.model_dump())
    _sync_overdue_status(schedule)
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.post("/{schedule_id}/complete", response_model=ScheduleOut)
def complete_schedule(schedule_id: int, db: Session = Depends(get_db)):
    """Mark a maintenance cycle complete and advance next_due_date by frequency_days."""
    schedule = db.query(MaintenanceSchedule).filter(MaintenanceSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    today = date.today()
    schedule.last_completed_date = today
    schedule.next_due_date = today + timedelta(days=schedule.frequency_days)
    schedule.status = "scheduled"
    db.commit()
    db.refresh(schedule)
    return schedule


@router.patch("/{schedule_id}", response_model=ScheduleOut)
def update_schedule(schedule_id: int, payload: ScheduleUpdate, db: Session = Depends(get_db)):
    schedule = db.query(MaintenanceSchedule).filter(MaintenanceSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(schedule, field, value)
    _sync_overdue_status(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.delete("/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule(schedule_id: int, db: Session = Depends(get_db)):
    schedule = db.query(MaintenanceSchedule).filter(MaintenanceSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    db.delete(schedule)
    db.commit()
