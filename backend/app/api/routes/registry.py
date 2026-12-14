from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.mlflow.model_registry import list_mlflow_registered_models

router = APIRouter(prefix="/api/registry", tags=["MLflow Registry Sync"])


@router.get("/mlflow")
def get_live_mlflow_registry(db: Session = Depends(get_db)):
    return {"models": list_mlflow_registered_models()}
