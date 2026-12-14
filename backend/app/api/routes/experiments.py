from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from backend.app.core.security import get_current_user_optional
from backend.app.database.connection import get_db
from backend.app.database.schemas import ExperimentCreate
from backend.app.services import experiment_service

router = APIRouter(prefix="/api/experiments", tags=["Experiments"])


@router.get("")
def get_experiments(
    search: Optional[str] = Query(default=None),
    problem_type: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
):
    items = experiment_service.list_experiments(
        db=db,
        search=search,
        problem_type=problem_type,
        status_filter=status_filter,
    )
    return {"items": items, "total": len(items)}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_experiment(
    payload: ExperimentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    return experiment_service.create_experiment(
        db=db,
        name=payload.name.strip(),
        description=payload.description.strip(),
        problem_type=payload.problem_type,
        tags=payload.tags,
        user_id=current_user.id if current_user else None,
    )


@router.get("/{experiment_id}")
def get_experiment(experiment_id: int, db: Session = Depends(get_db)):
    return experiment_service.get_experiment_detail(db, experiment_id)


@router.delete("/{experiment_id}")
def delete_experiment(
    experiment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    return experiment_service.delete_experiment(
        db,
        experiment_id,
        user_id=current_user.id if current_user else None,
    )
