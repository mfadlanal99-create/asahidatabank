from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset
from ..schemas import AssetCreate, AssetOut, AssetUpdate

router = APIRouter(prefix="/api/assets", tags=["assets"])


@router.get("", response_model=list[AssetOut])
def list_assets(
    q: Optional[str] = Query(default=None),
    plant_area: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    criticality: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Asset)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                Asset.tag_code.ilike(pattern),
                Asset.name.ilike(pattern),
                Asset.manufacturer.ilike(pattern),
                Asset.category.ilike(pattern),
            )
        )
    if plant_area:
        query = query.filter(Asset.plant_area == plant_area)
    if status_filter:
        query = query.filter(Asset.status == status_filter)
    if criticality:
        query = query.filter(Asset.criticality == criticality)
    return query.order_by(Asset.tag_code.asc()).all()


@router.post("", response_model=AssetOut, status_code=status.HTTP_201_CREATED)
def create_asset(payload: AssetCreate, db: Session = Depends(get_db)):
    existing = db.query(Asset).filter(Asset.tag_code == payload.tag_code).first()
    if existing:
        raise HTTPException(status_code=409, detail=f"Asset tag '{payload.tag_code}' already exists.")
    asset = Asset(**payload.model_dump())
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.get("/{asset_id}", response_model=AssetOut)
def get_asset(asset_id: int, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")
    return asset


@router.patch("/{asset_id}", response_model=AssetOut)
def update_asset(asset_id: int, payload: AssetUpdate, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(asset, field, value)
    db.commit()
    db.refresh(asset)
    return asset


@router.delete("/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_asset(asset_id: int, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")
    db.delete(asset)
    db.commit()
