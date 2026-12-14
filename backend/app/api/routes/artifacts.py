from typing import Optional

from fastapi import APIRouter, Depends, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.services import artifact_service

router = APIRouter(prefix="/api/artifacts", tags=["Artifacts"])


@router.get("")
def list_artifacts(run_id: Optional[str] = Query(default=None), db: Session = Depends(get_db)):
    items = artifact_service.list_artifacts(db, run_id=run_id)
    return {"items": items, "total": len(items)}


@router.get("/{artifact_id}/download")
def download_artifact(artifact_id: int, db: Session = Depends(get_db)):
    file_path, filename = artifact_service.get_artifact_download_path(db, artifact_id)
    return FileResponse(path=str(file_path), filename=filename, media_type="application/octet-stream")
