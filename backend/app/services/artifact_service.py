from pathlib import Path
from typing import Any, Dict, List

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from backend.app.core.config import BASE_DIR, SAVED_MODELS_DIR
from backend.app.core.security import resolve_confined_path
from backend.app.database.models import Artifact
from backend.app.utils.helpers import safe_json_loads


def list_artifacts(db: Session, run_id: str | None = None) -> List[Dict[str, Any]]:
    query = db.query(Artifact)
    if run_id:
        query = query.filter(Artifact.mlflow_run_id == run_id)
    items = query.order_by(Artifact.created_at.desc()).all()
    return [
        {
            "id": a.id,
            "run_id": a.mlflow_run_id,
            "run_name": a.run.run_name if a.run else "",
            "experiment_name": a.run.experiment.name if a.run and a.run.experiment else "",
            "name": a.name,
            "artifact_type": a.artifact_type,
            "file_path": a.file_path,
            "file_size_bytes": a.file_size_bytes,
            "metadata": safe_json_loads(a.metadata_json, {}),
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a in items
    ]


def get_artifact_download_path(db: Session, artifact_id: int) -> tuple[Path, str]:
    art = db.query(Artifact).filter(Artifact.id == artifact_id).first()
    if not art:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Artifact not found.")

    candidate = Path(art.file_path)
    safe_path = resolve_confined_path(SAVED_MODELS_DIR, candidate.name)
    if not safe_path.exists():
        safe_path = resolve_confined_path(
            BASE_DIR,
            str(candidate.relative_to(BASE_DIR))
            if candidate.is_absolute() and str(candidate).startswith(str(BASE_DIR))
            else art.file_path,
        )
    if not safe_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Artifact file missing on disk.")
    return safe_path, art.name
