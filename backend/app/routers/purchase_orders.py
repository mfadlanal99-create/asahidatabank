from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import PurchaseOrder, SparePart, Vendor
from ..schemas import PurchaseOrderCreate, PurchaseOrderOut, PurchaseOrderUpdate

router = APIRouter(prefix="/api/purchase-orders", tags=["purchase-orders"])


@router.get("", response_model=list[PurchaseOrderOut])
def list_purchase_orders(
    q: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    vendor_id: Optional[int] = Query(default=None),
    part_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(PurchaseOrder)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                PurchaseOrder.po_number.ilike(pattern),
                PurchaseOrder.notes.ilike(pattern),
            )
        )
    if status_filter:
        query = query.filter(PurchaseOrder.status == status_filter)
    if vendor_id is not None:
        query = query.filter(PurchaseOrder.vendor_id == vendor_id)
    if part_id is not None:
        query = query.filter(PurchaseOrder.part_id == part_id)
    return query.order_by(PurchaseOrder.created_at.desc()).all()


@router.post("", response_model=PurchaseOrderOut, status_code=status.HTTP_201_CREATED)
def create_purchase_order(payload: PurchaseOrderCreate, db: Session = Depends(get_db)):
    if db.query(PurchaseOrder).filter(PurchaseOrder.po_number == payload.po_number).first():
        raise HTTPException(status_code=409, detail=f"Purchase order '{payload.po_number}' already exists.")
    if not db.query(Vendor).filter(Vendor.id == payload.vendor_id).first():
        raise HTTPException(status_code=404, detail="Linked vendor not found.")
    if not db.query(SparePart).filter(SparePart.id == payload.part_id).first():
        raise HTTPException(status_code=404, detail="Linked spare part not found.")

    total_cost = round(payload.quantity * payload.unit_cost, 2)
    po = PurchaseOrder(**payload.model_dump(), total_cost=total_cost)
    db.add(po)
    db.commit()
    db.refresh(po)
    return po


@router.get("/{po_id}", response_model=PurchaseOrderOut)
def get_purchase_order(po_id: int, db: Session = Depends(get_db)):
    po = db.query(PurchaseOrder).filter(PurchaseOrder.id == po_id).first()
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found.")
    return po


@router.patch("/{po_id}", response_model=PurchaseOrderOut)
def update_purchase_order(po_id: int, payload: PurchaseOrderUpdate, db: Session = Depends(get_db)):
    po = db.query(PurchaseOrder).filter(PurchaseOrder.id == po_id).first()
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found.")
    updates = payload.model_dump(exclude_unset=True)
    if updates.get("vendor_id") is not None and not db.query(Vendor).filter(Vendor.id == updates["vendor_id"]).first():
        raise HTTPException(status_code=404, detail="Linked vendor not found.")
    if updates.get("part_id") is not None and not db.query(SparePart).filter(SparePart.id == updates["part_id"]).first():
        raise HTTPException(status_code=404, detail="Linked spare part not found.")

    for field, value in updates.items():
        setattr(po, field, value)
    po.total_cost = round(po.quantity * po.unit_cost, 2)
    db.commit()
    db.refresh(po)
    return po


@router.post("/{po_id}/receive", response_model=PurchaseOrderOut)
def receive_purchase_order(po_id: int, db: Session = Depends(get_db)):
    """Mark a purchase order received and increment the linked spare part stock."""
    po = db.query(PurchaseOrder).filter(PurchaseOrder.id == po_id).first()
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found.")
    if po.status == "received":
        raise HTTPException(status_code=400, detail="Purchase order has already been received.")

    part = db.query(SparePart).filter(SparePart.id == po.part_id).first()
    if not part:
        raise HTTPException(status_code=404, detail="Linked spare part not found.")

    po.status = "received"
    part.quantity_on_hand += po.quantity
    db.commit()
    db.refresh(po)
    return po


@router.delete("/{po_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_purchase_order(po_id: int, db: Session = Depends(get_db)):
    po = db.query(PurchaseOrder).filter(PurchaseOrder.id == po_id).first()
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found.")
    db.delete(po)
    db.commit()
