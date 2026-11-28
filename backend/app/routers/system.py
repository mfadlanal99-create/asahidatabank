from fastapi import APIRouter

from scripts.backup import create_backup, list_backups
from ..config import settings

router = APIRouter(prefix="/api/system", tags=["system"])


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
