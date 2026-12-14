from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.app.core.security import get_current_user_optional
from backend.app.database.connection import get_db
from backend.app.database.schemas import (
    ClassificationTrainRequest,
    ClusteringTrainRequest,
    CompareRunsRequest,
    RegressionTrainRequest,
)
from backend.app.services import tracking_service

router = APIRouter(tags=["Runs & Machine Learning"])


@router.get("/api/runs")
def list_runs(
    experiment_id: Optional[int] = Query(default=None),
    task_type: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    items = tracking_service.list_runs(
        db=db,
        experiment_id=experiment_id,
        task_type=task_type,
        search=search,
    )
    return {"items": items, "total": len(items)}


@router.get("/api/runs/{run_id}")
def get_run(run_id: str, db: Session = Depends(get_db)):
    return tracking_service.get_run_by_id(db, run_id)


@router.post("/api/runs/compare")
def compare_runs(payload: CompareRunsRequest, db: Session = Depends(get_db)):
    return tracking_service.compare_runs(db, payload.run_ids)


@router.post("/api/ml/train/classification")
def train_classification(
    payload: ClassificationTrainRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    return tracking_service.trigger_ml_training(
        db=db,
        task_type="classification",
        payload=payload.model_dump(),
        user_id=current_user.id if current_user else None,
    )


@router.post("/api/ml/train/regression")
def train_regression(
    payload: RegressionTrainRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    return tracking_service.trigger_ml_training(
        db=db,
        task_type="regression",
        payload=payload.model_dump(),
        user_id=current_user.id if current_user else None,
    )


@router.post("/api/ml/train/clustering")
def train_clustering(
    payload: ClusteringTrainRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
):
    return tracking_service.trigger_ml_training(
        db=db,
        task_type="clustering",
        payload=payload.model_dump(),
        user_id=current_user.id if current_user else None,
    )
