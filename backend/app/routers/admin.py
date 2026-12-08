import json
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from scripts.backup import create_backup, list_backups
from ..database import get_db
from ..models import (
    Asset,
    AuditLog,
    BreakdownLog,
    Document,
    MaintenanceSchedule,
    PurchaseOrder,
    SafetyPermit,
    ShiftHandover,
    SparePart,
    SystemSetting,
    User,
    Vendor,
    WorkOrder,
)
from ..schemas import (
    AdminOverviewOut,
    AdminResetPasswordRequest,
    AuditLogOut,
    PurgeModuleRequest,
    SystemConfigOut,
    SystemSettingsUpdate,
    UserCreate,
    UserOut,
    UserUpdate,
)
from ..seed import seed_initial_data
from .auth import hash_password, require_admin
from .system import _db_engine_label, read_system_config

router = APIRouter(prefix="/api/admin", tags=["admin"])

DEFAULT_PERMISSIONS_BY_LEVEL: dict[str, list[str]] = {
    "admin": [
        "manage_users",
        "manage_settings",
        "delete_records",
        "approve_permits",
        "approve_pos",
        "edit_assets",
        "create_work_orders",
        "export_data",
        "trigger_backups",
    ],
    "manager": [
        "approve_permits",
        "approve_pos",
        "edit_assets",
        "create_work_orders",
        "export_data",
        "delete_records",
    ],
    "engineer": [
        "edit_assets",
        "create_work_orders",
        "approve_permits",
        "export_data",
    ],
    "operator": [
        "create_work_orders",
    ],
    "viewer": [],
}


def _log_audit(db: Session, admin: User, action: str, target: str, details: str) -> None:
    db.add(
        AuditLog(
            actor_username=admin.username,
            actor_name=admin.full_name,
            action=action,
            target=target,
            details=details,
        )
    )


@router.get("/overview", response_model=AdminOverviewOut)
def admin_overview(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Comprehensive system & database overview for the Admin Control Center."""
    backups = list_backups()
    return AdminOverviewOut(
        db_engine=_db_engine_label(),
        total_users=db.query(User).count(),
        active_users=db.query(User).filter(User.is_active == True).count(),  # noqa: E712
        admin_users=db.query(User).filter(User.access_level == "admin", User.is_active == True).count(),  # noqa: E712
        counts={
            "assets": db.query(Asset).count(),
            "work_orders": db.query(WorkOrder).count(),
            "parts": db.query(SparePart).count(),
            "vendors": db.query(Vendor).count(),
            "purchase_orders": db.query(PurchaseOrder).count(),
            "permits": db.query(SafetyPermit).count(),
            "handovers": db.query(ShiftHandover).count(),
            "documents": db.query(Document).count(),
            "schedules": db.query(MaintenanceSchedule).count(),
            "breakdowns": db.query(BreakdownLog).count(),
            "audit_logs": db.query(AuditLog).count(),
        },
        backup_count=len(backups),
        latest_backup=backups[0] if backups else None,
    )


@router.get("/users", response_model=list[UserOut])
def list_users(
    q: Optional[str] = Query(default=None),
    access_level: Optional[str] = Query(default=None),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(User)
    if access_level and access_level != "All":
        query = query.filter(User.access_level == access_level)
    users = query.order_by(User.id.asc()).all()
    if q:
        needle = q.strip().lower()
        users = [
            u
            for u in users
            if needle in u.username.lower()
            or needle in u.full_name.lower()
            or needle in u.role.lower()
            or needle in u.department.lower()
            or needle in (u.email or "").lower()
        ]
    return users


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    username = payload.username.strip().lower()
    if db.query(User).filter(User.username == username).first():
        raise HTTPException(status_code=409, detail=f"Username '{username}' already exists.")

    level = payload.access_level.lower()
    perms = payload.permissions
    if not perms or perms == "[]":
        perms = json.dumps(DEFAULT_PERMISSIONS_BY_LEVEL.get(level, []))

    user = User(
        username=username,
        full_name=payload.full_name.strip(),
        role=payload.role.strip(),
        department=payload.department.strip(),
        access_level=level,
        email=payload.email.strip(),
        phone=payload.phone.strip(),
        allowed_portals=payload.allowed_portals.strip() or "databank,smts,tools,teka",
        permissions=perms,
        password_hash=hash_password(payload.password),
        is_active=payload.is_active,
    )
    db.add(user)
    _log_audit(
        db,
        admin,
        "USER_CREATED",
        username,
        f"Created {level} account for {user.full_name} ({user.department})",
    )
    db.commit()
    db.refresh(user)
    return user


@router.put("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    payload: UserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Guard against removing the last active administrator
    active_admins = (
        db.query(User)
        .filter(User.access_level == "admin", User.is_active == True)  # noqa: E712
        .count()
    )
    if user.access_level == "admin" and user.is_active and active_admins <= 1:
        if payload.is_active is False or (payload.access_level and payload.access_level.lower() != "admin"):
            raise HTTPException(
                status_code=400,
                detail="Cannot demote or suspend the last active administrator.",
            )

    changes: list[str] = []
    if payload.full_name is not None:
        user.full_name = payload.full_name.strip()
        changes.append("full_name")
    if payload.role is not None:
        user.role = payload.role.strip()
        changes.append("role")
    if payload.department is not None:
        user.department = payload.department.strip()
        changes.append("department")
    if payload.access_level is not None:
        user.access_level = payload.access_level.lower()
        changes.append(f"access_level={user.access_level}")
    if payload.email is not None:
        user.email = payload.email.strip()
    if payload.phone is not None:
        user.phone = payload.phone.strip()
    if payload.allowed_portals is not None:
        user.allowed_portals = payload.allowed_portals.strip()
        changes.append("portals")
    if payload.permissions is not None:
        user.permissions = payload.permissions
        changes.append("permissions")
    if payload.is_active is not None:
        user.is_active = payload.is_active
        changes.append(f"active={user.is_active}")

    _log_audit(
        db,
        admin,
        "USER_UPDATED",
        user.username,
        f"Updated {', '.join(changes) if changes else 'profile'}",
    )
    db.commit()
    db.refresh(user)
    return user


@router.post("/users/{user_id}/reset-password")
def reset_user_password(
    user_id: int,
    payload: AdminResetPasswordRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    user.password_hash = hash_password(payload.new_password)
    _log_audit(
        db,
        admin,
        "PASSWORD_RESET",
        user.username,
        f"Admin reset password for {user.full_name}",
    )
    db.commit()
    return {"status": "ok", "username": user.username}


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    if user.id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own active admin account.")
    if user.access_level == "admin":
        active_admins = (
            db.query(User)
            .filter(User.access_level == "admin", User.is_active == True)  # noqa: E712
            .count()
        )
        if active_admins <= 1:
            raise HTTPException(status_code=400, detail="Cannot delete the last active administrator.")
    username = user.username
    full_name = user.full_name
    db.delete(user)
    _log_audit(db, admin, "USER_DELETED", username, f"Deleted user account {full_name}")
    db.commit()


@router.get("/settings", response_model=SystemConfigOut)
def get_admin_settings(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return read_system_config(db)


@router.put("/settings", response_model=SystemConfigOut)
def update_admin_settings(
    payload: SystemSettingsUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    updates = payload.model_dump(exclude_none=True)
    for key, val in updates.items():
        str_val = "true" if val is True else "false" if val is False else str(val)
        row = db.query(SystemSetting).filter(SystemSetting.key == key).first()
        if row:
            row.value = str_val
            row.updated_by = admin.full_name
            row.updated_at = datetime.now(timezone.utc)
        else:
            db.add(SystemSetting(key=key, value=str_val, updated_by=admin.full_name))

    if updates:
        _log_audit(
            db,
            admin,
            "SETTINGS_UPDATED",
            "system_settings",
            f"Updated keys: {', '.join(sorted(updates.keys()))}",
        )
    db.commit()
    return read_system_config(db)


@router.get("/audit-logs", response_model=list[AuditLogOut])
def get_audit_logs(
    limit: int = Query(default=100, ge=1, le=500),
    action: Optional[str] = Query(default=None),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(AuditLog)
    if action and action != "All":
        query = query.filter(AuditLog.action == action)
    return query.order_by(AuditLog.created_at.desc(), AuditLog.id.desc()).limit(limit).all()


@router.get("/backups")
def admin_list_backups(_admin: User = Depends(require_admin)):
    backups = list_backups()
    return {
        "db_engine": _db_engine_label(),
        "backup_count": len(backups),
        "backups": backups,
    }


@router.post("/backups")
def admin_create_backup(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    created = create_backup()
    _log_audit(db, admin, "BACKUP_CREATED", created.get("filename") or created.get("file_name") or "backup.zip", "Triggered on-demand full backup")
    db.commit()
    backups = list_backups()
    return {"status": "ok", "backup": created, "backup_count": len(backups), "backups": backups}


@router.post("/database/reseed")
def admin_reseed_database(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    seed_initial_data(db, force=True)
    _log_audit(db, admin, "DATA_RESEEDED", "database", "Idempotently restored baseline plant sample data")
    db.commit()
    return {"status": "ok", "message": "Baseline plant records verified & restored."}


@router.post("/database/purge-module")
def admin_purge_module(
    payload: PurgeModuleRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target = payload.target.strip().lower()
    removed = 0
    if target == "resolved_breakdowns":
        removed = db.query(BreakdownLog).filter(BreakdownLog.status == "resolved").delete()
    elif target == "completed_work_orders":
        removed = db.query(WorkOrder).filter(WorkOrder.status == "completed").delete()
    elif target == "cleared_permits":
        removed = db.query(SafetyPermit).filter(SafetyPermit.status == "cleared").delete()
    elif target == "acknowledged_handovers":
        removed = db.query(ShiftHandover).filter(ShiftHandover.status == "acknowledged").delete()
    else:
        raise HTTPException(status_code=400, detail=f"Unknown purge target: {target}")

    _log_audit(db, admin, "BULK_PURGE", target, f"Purged {removed} archived record(s)")
    db.commit()
    return {"status": "ok", "target": target, "removed": removed}


@router.get("/export-json")
def admin_export_snapshot(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Export a complete JSON snapshot of the entire CMMS database."""
    def _serialize(rows):
        out = []
        for r in rows:
            d = {}
            for col in r.__table__.columns:
                if col.name == "password_hash":
                    continue
                val = getattr(r, col.name)
                d[col.name] = val.isoformat() if hasattr(val, "isoformat") else val
            out.append(d)
        return out

    snapshot = {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "exported_by": admin.username,
        "settings": read_system_config(db).model_dump(),
        "users": _serialize(db.query(User).all()),
        "assets": _serialize(db.query(Asset).all()),
        "work_orders": _serialize(db.query(WorkOrder).all()),
        "parts": _serialize(db.query(SparePart).all()),
        "vendors": _serialize(db.query(Vendor).all()),
        "purchase_orders": _serialize(db.query(PurchaseOrder).all()),
        "permits": _serialize(db.query(SafetyPermit).all()),
        "handovers": _serialize(db.query(ShiftHandover).all()),
        "schedules": _serialize(db.query(MaintenanceSchedule).all()),
        "breakdowns": _serialize(db.query(BreakdownLog).all()),
        "documents": _serialize(db.query(Document).all()),
    }
    _log_audit(db, admin, "SNAPSHOT_EXPORTED", "database", "Exported full JSON system snapshot")
    db.commit()
    return JSONResponse(
        content=snapshot,
        headers={"Content-Disposition": 'attachment; filename="asahimas_databank_snapshot.json"'},
    )
