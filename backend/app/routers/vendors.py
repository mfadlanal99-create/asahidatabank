from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Vendor
from ..schemas import VendorCreate, VendorOut, VendorUpdate

router = APIRouter(prefix="/api/vendors", tags=["vendors"])


@router.get("", response_model=list[VendorOut])
def list_vendors(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    contract_status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Vendor)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                Vendor.vendor_code.ilike(pattern),
                Vendor.name.ilike(pattern),
                Vendor.specialty.ilike(pattern),
                Vendor.contact_person.ilike(pattern),
            )
        )
    if category:
        query = query.filter(Vendor.category == category)
    if contract_status:
        query = query.filter(Vendor.contract_status == contract_status)
    return query.order_by(Vendor.name.asc()).all()


@router.post("", response_model=VendorOut, status_code=status.HTTP_201_CREATED)
def create_vendor(payload: VendorCreate, db: Session = Depends(get_db)):
    if db.query(Vendor).filter(Vendor.vendor_code == payload.vendor_code).first():
        raise HTTPException(status_code=409, detail=f"Vendor code '{payload.vendor_code}' already exists.")
    vendor = Vendor(**payload.model_dump())
    db.add(vendor)
    db.commit()
    db.refresh(vendor)
    return vendor


@router.get("/{vendor_id}", response_model=VendorOut)
def get_vendor(vendor_id: int, db: Session = Depends(get_db)):
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found.")
    return vendor


@router.patch("/{vendor_id}", response_model=VendorOut)
def update_vendor(vendor_id: int, payload: VendorUpdate, db: Session = Depends(get_db)):
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(vendor, field, value)
    db.commit()
    db.refresh(vendor)
    return vendor


@router.delete("/{vendor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vendor(vendor_id: int, db: Session = Depends(get_db)):
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found.")
    db.delete(vendor)
    db.commit()
