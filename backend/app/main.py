from contextlib import asynccontextmanager
from datetime import date, timedelta
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, SessionLocal, engine, get_db
from .models import Asset, BreakdownLog, Document, MaintenanceSchedule, SparePart, Vendor, WorkOrder
from .routers import (
    activity,
    ai,
    analytics,
    assets,
    auth,
    breakdowns,
    documents,
    export,
    handovers,
    parts,
    permits,
    purchase_orders,
    schedules,
    system,
    vendors,
    work_orders,
)
from .schemas import DashboardSummary
from .seed import seed_initial_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(assets.router)
app.include_router(documents.router)
app.include_router(schedules.router)
app.include_router(breakdowns.router)
app.include_router(work_orders.router)
app.include_router(parts.router)
app.include_router(vendors.router)
app.include_router(purchase_orders.router)
app.include_router(permits.router)
app.include_router(handovers.router)
app.include_router(analytics.router)
app.include_router(activity.router)
app.include_router(export.router)
app.include_router(system.router)
app.include_router(ai.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": settings.app_name}


@app.get("/api/dashboard/summary", response_model=DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db)):
    today = date.today()
    soon = today + timedelta(days=7)

    total_assets = db.query(Asset).count()
    operational_assets = db.query(Asset).filter(Asset.status == "operational").count()
    down_assets = db.query(Asset).filter(Asset.status == "down").count()
    total_documents = db.query(Document).count()

    total_schedules = db.query(MaintenanceSchedule).count()
    overdue_schedules = (
        db.query(MaintenanceSchedule)
        .filter(MaintenanceSchedule.status != "completed", MaintenanceSchedule.next_due_date < today)
        .count()
    )
    due_soon_schedules = (
        db.query(MaintenanceSchedule)
        .filter(
            MaintenanceSchedule.status != "completed",
            MaintenanceSchedule.next_due_date >= today,
            MaintenanceSchedule.next_due_date <= soon,
        )
        .count()
    )

    total_breakdowns = db.query(BreakdownLog).count()
    open_breakdowns = db.query(BreakdownLog).filter(BreakdownLog.status != "resolved").count()
    total_downtime = db.query(func.coalesce(func.sum(BreakdownLog.downtime_hours), 0.0)).scalar() or 0.0
    mttr = round(float(total_downtime) / total_breakdowns, 2) if total_breakdowns > 0 else 0.0

    open_work_orders = (
        db.query(WorkOrder).filter(WorkOrder.status.notin_(["completed", "cancelled"])).count()
    )
    low_stock_parts = (
        db.query(SparePart).filter(SparePart.quantity_on_hand <= SparePart.reorder_point).count()
    )
    active_vendors = db.query(Vendor).filter(Vendor.contract_status == "active").count()
    total_maintenance_cost = round(
        float(db.query(func.coalesce(func.sum(WorkOrder.actual_cost_usd), 0.0)).scalar() or 0.0),
        2,
    )
    pm_compliance_pct = (
        round(((total_schedules - overdue_schedules) / total_schedules) * 100.0, 1)
        if total_schedules > 0
        else 100.0
    )

    return DashboardSummary(
        total_assets=total_assets,
        operational_assets=operational_assets,
        down_assets=down_assets,
        total_documents=total_documents,
        total_schedules=total_schedules,
        overdue_schedules=overdue_schedules,
        due_soon_schedules=due_soon_schedules,
        open_breakdowns=open_breakdowns,
        total_breakdowns=total_breakdowns,
        total_downtime_hours=round(float(total_downtime), 2),
        mttr_hours=mttr,
        open_work_orders=open_work_orders,
        low_stock_parts=low_stock_parts,
        active_vendors=active_vendors,
        total_maintenance_cost=total_maintenance_cost,
        pm_compliance_pct=pm_compliance_pct,
    )
