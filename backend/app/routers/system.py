from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from scripts.backup import create_backup, list_backups
from ..config import settings
from ..database import get_db
from ..models import SystemSetting
from ..schemas import SystemConfigOut

router = APIRouter(prefix="/api/system", tags=["system"])


def read_system_config(db: Session) -> SystemConfigOut:
    rows = {r.key: r.value for r in db.query(SystemSetting).all()}
    return SystemConfigOut(
        site_name=rows.get("site_name", "Asahimas Data Bank"),
        plant_name=rows.get("plant_name", "Asahimas Flat Glass — Cikampek Plant"),
        announcement_banner=rows.get("announcement_banner", ""),
        announcement_level=rows.get("announcement_level", "info"),
        maintenance_mode=rows.get("maintenance_mode", "false").lower() == "true",
        enable_smts_portal=rows.get("enable_smts_portal", "true").lower() != "false",
        enable_tools_portal=rows.get("enable_tools_portal", "true").lower() != "false",
        enable_teka_portal=rows.get("enable_teka_portal", "true").lower() != "false",
        allow_self_registration=rows.get("allow_self_registration", "false").lower() == "true",
    )


@router.get("/config", response_model=SystemConfigOut)
def get_public_config(db: Session = Depends(get_db)):
    """Return global website configuration for portal visibility, banner, and maintenance mode."""
    return read_system_config(db)


def _db_engine_label() -> str:
    url = settings.database_url.lower()
    if url.startswith("postgresql"):
        return "postgresql"
    if url.startswith("sqlite"):
        return "sqlite"
    return url.split(":", 1)[0]


@router.get("/backup-status")
def get_backup_status():
    """Report database engine and on-premise backup archive status."""
    backups = list_backups()
    return {
        "db_engine": _db_engine_label(),
        "backup_count": len(backups),
        "latest_backup": backups[0] if backups else None,
    }


@router.post("/backup")
def trigger_backup():
    """Trigger an on-demand zip backup of the database and document vault."""
    created = create_backup()
    backups = list_backups()
    return {
        "status": "ok",
        "backup": created,
        "backup_count": len(backups),
    }
