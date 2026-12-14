import io
import json
import time
from typing import Optional

import pandas as pd
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from backend.app.core.config import DATASETS_DIR
from backend.app.core.security import get_current_user_optional, resolve_confined_path
from backend.app.database.connection import get_db
from backend.app.database.models import ActivityLog, Dataset
from backend.app.utils.helpers import safe_json_loads
from backend.app.utils.validators import validate_safe_filename

router = APIRouter(prefix="/api/datasets", tags=["Datasets"])


def _serialize_dataset(ds: Dataset, include_preview: bool = False):
    payload = {
        "id": ds.id,
        "name": ds.name,
        "filename": ds.filename,
        "file_size_bytes": ds.file_size_bytes,
        "row_count": ds.row_count,
        "column_count": ds.column_count,
        "missing_values_count": ds.missing_values_count,
        "columns": safe_json_loads(ds.columns_json, []),
        "missing_summary": safe_json_loads(ds.missing_summary_json, {}),
        "created_at": ds.created_at.isoformat() if ds.created_at else None,
    }
    if include_preview:
        payload["preview"] = safe_json_loads(ds.preview_json, [])
    return payload


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_dataset(
    file: UploadFile = File(...),
    name: Optional[str] = Form(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    safe_filename = validate_safe_filename(file.filename or "dataset.csv")
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded CSV file is empty.")
    if len(raw_bytes) > 15 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Dataset exceeds 15 MB limit.")

    try:
        df = pd.read_csv(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid CSV format: {exc}") from exc

    if df.empty or df.shape[1] == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="CSV contains no rows or columns.")

    stored_name = f"{int(time.time())}_{safe_filename}"
    dest_path = resolve_confined_path(DATASETS_DIR, stored_name)
    dest_path.write_bytes(raw_bytes)

    missing_summary = {str(col): int(df[col].isna().sum()) for col in df.columns}
    preview = df.head(15).fillna("").to_dict(orient="records")

    ds = Dataset(
        name=(name or safe_filename.rsplit(".", 1)[0]).strip(),
        filename=stored_name,
        file_path=str(dest_path),
        file_size_bytes=len(raw_bytes),
        row_count=int(df.shape[0]),
        column_count=int(df.shape[1]),
        missing_values_count=int(sum(missing_summary.values())),
        columns_json=json.dumps([str(c) for c in df.columns]),
        missing_summary_json=json.dumps(missing_summary),
        preview_json=json.dumps(preview),
    )
    db.add(ds)
    db.flush()
    db.add(
        ActivityLog(
            user_id=current_user.id if current_user else None,
            action="Dataset Uploaded",
            entity_type="dataset",
            entity_id=str(ds.id),
            level="INFO",
            details=f"Uploaded dataset '{ds.name}' ({ds.row_count} rows x {ds.column_count} cols)",
        )
    )
    db.commit()
    db.refresh(ds)
    return _serialize_dataset(ds, include_preview=True)


@router.get("")
def list_datasets(db: Session = Depends(get_db)):
    items = db.query(Dataset).order_by(Dataset.created_at.desc()).all()
    return {"items": [_serialize_dataset(d, include_preview=True) for d in items], "total": len(items)}


@router.get("/{dataset_id}")
def get_dataset(dataset_id: int, db: Session = Depends(get_db)):
    ds = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not ds:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found.")
    return _serialize_dataset(ds, include_preview=True)
