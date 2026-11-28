from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
import zipfile

BACKEND_DIR = Path(__file__).resolve().parent.parent
DEFAULT_BACKUP_DIR = BACKEND_DIR / "backups"
DEFAULT_DB_PATH = BACKEND_DIR / "asahi_databank.db"
DEFAULT_DOCS_DIR = BACKEND_DIR / "storage" / "documents"


def create_backup(
    backup_dir: Path = DEFAULT_BACKUP_DIR,
    db_path: Path = DEFAULT_DB_PATH,
    docs_dir: Path = DEFAULT_DOCS_DIR,
    keep_latest: int = 10,
) -> dict:
    """Create a timestamped zip backup of SQLite DB and document vault, pruning older archives."""
    backup_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    archive_path = backup_dir / f"asahi_backup_{stamp}.zip"

    # Avoid filename collision if triggered twice within the same second
    suffix = 1
    while archive_path.exists():
        archive_path = backup_dir / f"asahi_backup_{stamp}_{suffix}.zip"
        suffix += 1

    included_files = 0
    with zipfile.ZipFile(archive_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        if db_path.exists() and db_path.is_file():
            zf.write(db_path, arcname=db_path.name)
            included_files += 1
        if docs_dir.exists() and docs_dir.is_dir():
            for file_path in docs_dir.rglob("*"):
                if file_path.is_file():
                    rel = file_path.relative_to(BACKEND_DIR)
                    zf.write(file_path, arcname=rel.as_posix())
                    included_files += 1

    # Keep only the latest `keep_latest` archives
    archives = sorted(backup_dir.glob("asahi_backup_*.zip"), key=lambda p: p.stat().st_mtime, reverse=True)
    pruned = 0
    for old_archive in archives[keep_latest:]:
        old_archive.unlink(missing_ok=True)
        pruned += 1

    return {
        "filename": archive_path.name,
        "path": str(archive_path),
        "size_bytes": archive_path.stat().st_size,
        "included_files": included_files,
        "pruned_count": pruned,
        "created_at": datetime.fromtimestamp(archive_path.stat().st_mtime, tz=timezone.utc).isoformat(),
    }


def list_backups(backup_dir: Path = DEFAULT_BACKUP_DIR) -> list[dict]:
    """Return existing backup archives sorted newest-first."""
    if not backup_dir.exists():
        return []
    archives = sorted(backup_dir.glob("asahi_backup_*.zip"), key=lambda p: p.stat().st_mtime, reverse=True)
    return [
        {
            "filename": p.name,
            "size_bytes": p.stat().st_size,
            "created_at": datetime.fromtimestamp(p.stat().st_mtime, tz=timezone.utc).isoformat(),
        }
        for p in archives
    ]


if __name__ == "__main__":
    result = create_backup()
    print(f"Backup created: {result['filename']} ({result['size_bytes']} bytes, {result['included_files']} files)")
