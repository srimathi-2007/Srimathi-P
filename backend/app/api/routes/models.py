from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from backend.app.core.security import get_current_user_optional
from backend.app.database.connection import get_db
from backend.app.database.schemas import RegisterModelRequest, StageTransitionRequest
from backend.app.services import model_service

router = APIRouter(prefix="/api/models", tags=["Model Registry"])


@router.get("")
def list_models(search: Optional[str] = Query(default=None), db: Session = Depends(get_db)):
    items = model_service.list_registered_models(db, search=search)
    return {"items": items, "total": len(items)}


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_model(
    payload: RegisterModelRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    return model_service.register_model_from_run(
        db=db,
        run_id=payload.run_id,
        model_name=payload.model_name.strip(),
        description=payload.description.strip(),
        stage=payload.stage,
        user_id=current_user.id if current_user else None,
    )


@router.get("/{name}")
def get_model(name: str, db: Session = Depends(get_db)):
    return model_service.get_registered_model_by_name(db, name)


@router.patch("/{name}/versions/{version}/stage")
def transition_stage(
    name: str,
    version: int,
    payload: StageTransitionRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    return model_service.update_model_version_stage(
        db=db,
        model_name=name,
        version=version,
        stage=payload.stage,
        user_id=current_user.id if current_user else None,
    )
