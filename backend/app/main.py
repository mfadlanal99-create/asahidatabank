from contextlib import asynccontextmanager
from datetime import date, timedelta
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, inspect, text
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, SessionLocal, engine, get_db
from .models import Asset, AuditLog, BreakdownLog, Document, MaintenanceSchedule, SparePart, User, Vendor, WorkOrder
from .routers import (
    activity,
    admin,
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


def _ensure_user_columns() -> None:
    """Safely add new RBAC columns to existing users table without dropping data."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return
    existing = {col["name"] for col in inspector.get_columns("users")}
    alters = [
        ("access_level", "VARCHAR(30) NOT NULL DEFAULT 'operator'"),
        ("email", "VARCHAR(150) NOT NULL DEFAULT ''"),
        ("phone", "VARCHAR(60) NOT NULL DEFAULT ''"),
        ("allowed_portals", "VARCHAR(120) NOT NULL DEFAULT 'databank,smts,tools,teka'"),
        ("permissions", "TEXT NOT NULL DEFAULT '[]'"),
        ("last_login_at", "DATETIME NULL"),
    ]
    with engine.begin() as conn:
        for col_name, col_def in alters:
            if col_name not in existing:
                conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_def}"))
        conn.execute(
            text(
                "UPDATE users SET allowed_portals = 'databank,smts,tools,teka' "
                "WHERE allowed_portals = 'databank,smts,tools'"
            )
        )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _ensure_user_columns()
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)


@app.middleware("http")
async def audit_mutations_middleware(request, call_next):
    """Persist an AuditLog entry for every successful API write/delete operation."""
    response = await call_next(request)
    path = request.url.path
    method = request.method.upper()
    if (
        method in {"POST", "PUT", "PATCH", "DELETE"}
        and path.startswith("/api/")
        and not path.startswith("/api/auth/login")
        and not path.startswith("/api/auth/change-password")
        and not path.startswith("/api/admin/")
        and not path.startswith("/api/ai/")
        and 200 <= response.status_code < 300
    ):
        db = SessionLocal()
        try:
            actor_username = "system"
            actor_name = "Plant User"
            auth_hdr = request.headers.get("authorization", "")
            if auth_hdr.lower().startswith("bearer "):
                claims = auth._decode_token(auth_hdr.split(" ", 1)[1].strip())
                if claims:
                    u = db.query(User).filter(User.id == claims.get("uid")).first()
                    if u:
                        actor_username = u.username
                        actor_name = u.full_name
            parts = [p for p in path.split("/") if p]
            module = parts[1] if len(parts) > 1 else "api"
            verb_map = {"POST": "CREATED", "PUT": "UPDATED", "PATCH": "UPDATED", "DELETE": "DELETED"}
            action = f"{module.upper()}_{verb_map.get(method, method)}"
            db.add(
                AuditLog(
                    actor_username=actor_username,
                    actor_name=actor_name,
                    action=action,
                    target=path,
                    details=f"{method} {path} -> HTTP {response.status_code}",
                )
            )
            db.commit()
        except Exception:
            db.rollback()
        finally:
            db.close()
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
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
