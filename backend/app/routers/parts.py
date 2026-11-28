from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, SparePart, Vendor
from ..schemas import SparePartAdjust, SparePartCreate, SparePartOut, SparePartUpdate

router = APIRouter(prefix="/api/parts", tags=["parts"])


@router.get("", response_model=list[SparePartOut])
def list_parts(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    low_stock: Optional[bool] = Query(default=None),
    asset_id: Optional[int] = Query(default=None),
    vendor_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(SparePart)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                SparePart.part_number.ilike(pattern),
                SparePart.name.ilike(pattern),
                SparePart.category.ilike(pattern),
                SparePart.warehouse_location.ilike(pattern),
            )
        )
    if category:
        query = query.filter(SparePart.category == category)
    if low_stock is True:
        query = query.filter(SparePart.quantity_on_hand <= SparePart.reorder_point)
    elif low_stock is False:
        query = query.filter(SparePart.quantity_on_hand > SparePart.reorder_point)
    if asset_id is not None:
        query = query.filter(SparePart.asset_id == asset_id)
    if vendor_id is not None:
        query = query.filter(SparePart.vendor_id == vendor_id)
    return query.order_by(SparePart.part_number.asc()).all()


@router.post("", response_model=SparePartOut, status_code=status.HTTP_201_CREATED)
def create_part(payload: SparePartCreate, db: Session = Depends(get_db)):
    if db.query(SparePart).filter(SparePart.part_number == payload.part_number).first():
        raise HTTPException(status_code=409, detail=f"Part number '{payload.part_number}' already exists.")
    if payload.asset_id is not None and not db.query(Asset).filter(Asset.id == payload.asset_id).first():
        raise HTTPException(status_code=404, detail="Linked asset not found.")
    if payload.vendor_id is not None and not db.query(Vendor).filter(Vendor.id == payload.vendor_id).first():
        raise HTTPException(status_code=404, detail="Linked vendor not found.")
    part = SparePart(**payload.model_dump())
    db.add(part)
    db.commit()
    db.refresh(part)
    return part


@router.get("/{part_id}", response_model=SparePartOut)
def get_part(part_id: int, db: Session = Depends(get_db)):
    part = db.query(SparePart).filter(SparePart.id == part_id).first()
    if not part:
        raise HTTPException(status_code=404, detail="Spare part not found.")
    return part


@router.patch("/{part_id}", response_model=SparePartOut)
def update_part(part_id: int, payload: SparePartUpdate, db: Session = Depends(get_db)):
    part = db.query(SparePart).filter(SparePart.id == part_id).first()
    if not part:
        raise HTTPException(status_code=404, detail="Spare part not found.")
    updates = payload.model_dump(exclude_unset=True)
    if updates.get("asset_id") is not None and not db.query(Asset).filter(Asset.id == updates["asset_id"]).first():
        raise HTTPException(status_code=404, detail="Linked asset not found.")
    if updates.get("vendor_id") is not None and not db.query(Vendor).filter(Vendor.id == updates["vendor_id"]).first():
        raise HTTPException(status_code=404, detail="Linked vendor not found.")
    for field, value in updates.items():
        setattr(part, field, value)
    db.commit()
    db.refresh(part)
    return part


@router.post("/{part_id}/adjust", response_model=SparePartOut)
def adjust_part_stock(part_id: int, payload: SparePartAdjust, db: Session = Depends(get_db)):
    """Increment or decrement spare part stock level with non-negative guard."""
    part = db.query(SparePart).filter(SparePart.id == part_id).first()
    if not part:
        raise HTTPException(status_code=404, detail="Spare part not found.")
    new_qty = part.quantity_on_hand + payload.delta
    if new_qty < 0:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient stock: current quantity is {part.quantity_on_hand}, requested delta is {payload.delta}.",
        )
    part.quantity_on_hand = new_qty
    if payload.reason:
        prefix = f"{part.notes}\n" if part.notes else ""
        part.notes = f"{prefix}[Stock {payload.delta:+d}] {payload.reason}".strip()
    db.commit()
    db.refresh(part)
    return part


@router.delete("/{part_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_part(part_id: int, db: Session = Depends(get_db)):
    part = db.query(SparePart).filter(SparePart.id == part_id).first()
    if not part:
        raise HTTPException(status_code=404, detail="Spare part not found.")
    db.delete(part)
    db.commit()
