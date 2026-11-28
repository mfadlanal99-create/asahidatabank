import uuid
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Asset, Document
from ..schemas import DocumentOut

router = APIRouter(prefix="/api/documents", tags=["documents"])


def _ensure_upload_dir() -> Path:
    path = Path(settings.upload_dir)
    path.mkdir(parents=True, exist_ok=True)
    return path


@router.get("", response_model=list[DocumentOut])
def list_documents(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    asset_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Document)
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                Document.doc_number.ilike(pattern),
                Document.title.ilike(pattern),
                Document.file_name.ilike(pattern),
                Document.notes.ilike(pattern),
            )
        )
    if category:
        query = query.filter(Document.category == category)
    if asset_id is not None:
        query = query.filter(Document.asset_id == asset_id)
    return query.order_by(Document.created_at.desc()).all()


@router.post("", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    doc_number: str = Form(...),
    title: str = Form(...),
    category: str = Form(...),
    version: str = Form("1.0"),
    asset_id: Optional[int] = Form(None),
    uploaded_by: str = Form("Maintenance Engineering"),
    notes: str = Form(""),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if db.query(Document).filter(Document.doc_number == doc_number).first():
        raise HTTPException(status_code=409, detail=f"Document number '{doc_number}' already exists.")

    if asset_id is not None and not db.query(Asset).filter(Asset.id == asset_id).first():
        raise HTTPException(status_code=404, detail="Linked asset not found.")

    upload_dir = _ensure_upload_dir()
    safe_name = Path(file.filename or "document.bin").name
    stored_name = f"{uuid.uuid4().hex}_{safe_name}"
    dest = upload_dir / stored_name

    content = await file.read()
    dest.write_bytes(content)

    doc = Document(
        doc_number=doc_number,
        title=title,
        category=category,
        version=version,
        asset_id=asset_id,
        file_name=safe_name,
        file_path=str(dest),
        file_size=len(content),
        mime_type=file.content_type or "application/octet-stream",
        uploaded_by=uploaded_by,
        notes=notes,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.get("/{doc_id}/download")
def download_document(
    doc_id: int,
    inline: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    file_path = Path(doc.file_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Stored file not found on disk.")
    disposition = "inline" if inline else "attachment"
    return FileResponse(
        path=file_path,
        media_type=doc.mime_type,
        headers={"Content-Disposition": f'{disposition}; filename="{doc.file_name}"'},
    )


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    file_path = Path(doc.file_path)
    if file_path.exists():
        file_path.unlink(missing_ok=True)
    db.delete(doc)
    db.commit()
