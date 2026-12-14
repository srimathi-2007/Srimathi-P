from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from backend.app.database.models import (
    ActivityLog,
    ExperimentRun,
    ModelVersion,
    RegisteredModel,
)
from backend.app.mlflow.model_registry import register_run_model, transition_model_stage


def serialize_registered_model(rm: RegisteredModel) -> Dict[str, Any]:
    versions = sorted(rm.versions or [], key=lambda v: v.version, reverse=True)
    return {
        "id": rm.id,
        "name": rm.name,
        "description": rm.description,
        "task_type": rm.task_type,
        "latest_version": rm.latest_version,
        "current_stage": rm.current_stage,
        "best_metric_name": rm.best_metric_name,
        "best_metric_value": round(float(rm.best_metric_value), 4),
        "created_at": rm.created_at.isoformat() if rm.created_at else None,
        "updated_at": rm.updated_at.isoformat() if rm.updated_at else None,
        "versions": [
            {
                "id": v.id,
                "version": v.version,
                "run_id": v.run_id,
                "mlflow_model_uri": v.mlflow_model_uri,
                "stage": v.stage,
                "accuracy_or_score": round(float(v.accuracy_or_score), 4),
                "metric_name": v.metric_name,
                "algorithm": v.algorithm,
                "description": v.description,
                "created_at": v.created_at.isoformat() if v.created_at else None,
            }
            for v in versions
        ],
    }


def list_registered_models(db: Session, search: Optional[str] = None) -> List[Dict[str, Any]]:
    models = db.query(RegisteredModel).order_by(RegisteredModel.updated_at.desc()).all()
    if search:
        term = search.lower().strip()
        models = [m for m in models if term in m.name.lower() or term in m.description.lower()]
    return [serialize_registered_model(m) for m in models]


def get_registered_model_by_name(db: Session, model_name: str) -> Dict[str, Any]:
    rm = db.query(RegisteredModel).filter(RegisteredModel.name == model_name).first()
    if not rm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registered model not found.")
    return serialize_registered_model(rm)


def register_model_from_run(
    db: Session,
    run_id: str,
    model_name: str,
    description: str,
    stage: str = "Staging",
    user_id: Optional[int] = None,
) -> Dict[str, Any]:
    run = db.query(ExperimentRun).filter(ExperimentRun.run_id == run_id).first()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Run ID not found.")

    mlflow_reg = register_run_model(
        run_id=run_id,
        model_name=model_name,
        description=description,
        stage=stage,
    )

    rm = db.query(RegisteredModel).filter(RegisteredModel.name == model_name).first()
    if not rm:
        rm = RegisteredModel(
            name=model_name,
            description=description or f"Registered {run.algorithm} model from {run.experiment.name}",
            task_type=run.task_type,
            latest_version=mlflow_reg["version"],
            current_stage=stage,
            best_metric_name=run.primary_metric_name,
            best_metric_value=run.primary_metric_value,
        )
        db.add(rm)
        db.flush()
    else:
        existing_versions = [v.version for v in rm.versions]
        next_ver = max(existing_versions) + 1 if existing_versions else mlflow_reg["version"]
        mlflow_reg["version"] = max(next_ver, mlflow_reg["version"])
        rm.latest_version = mlflow_reg["version"]
        rm.current_stage = stage
        if description:
            rm.description = description
        if run.primary_metric_value >= rm.best_metric_value:
            rm.best_metric_value = run.primary_metric_value
            rm.best_metric_name = run.primary_metric_name

    if stage == "Production":
        for prev in rm.versions:
            if prev.stage == "Production":
                prev.stage = "Archived"

    mv = ModelVersion(
        model_id=rm.id,
        version=mlflow_reg["version"],
        run_id=run.run_id,
        mlflow_model_uri=mlflow_reg["model_uri"],
        stage=stage,
        accuracy_or_score=run.primary_metric_value,
        metric_name=run.primary_metric_name,
        algorithm=run.algorithm,
        description=description or f"{run.algorithm} trained on {run.dataset_name}",
    )
    db.add(mv)
    db.add(
        ActivityLog(
            user_id=user_id,
            action="Model Registered",
            entity_type="model",
            entity_id=f"{model_name}:v{mv.version}",
            level="INFO",
            details=f"Registered {model_name} v{mv.version} ({run.algorithm}) in stage '{stage}'",
        )
    )
    db.commit()
    db.refresh(rm)
    return serialize_registered_model(rm)


def update_model_version_stage(
    db: Session,
    model_name: str,
    version: int,
    stage: str,
    user_id: Optional[int] = None,
) -> Dict[str, Any]:
    rm = db.query(RegisteredModel).filter(RegisteredModel.name == model_name).first()
    if not rm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registered model not found.")
    mv = (
        db.query(ModelVersion)
        .filter(ModelVersion.model_id == rm.id, ModelVersion.version == version)
        .first()
    )
    if not mv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Model version not found.")

    transition_model_stage(model_name, version, stage)

    if stage == "Production":
        for v in rm.versions:
            if v.stage == "Production" and v.id != mv.id:
                v.stage = "Archived"

    mv.stage = stage
    rm.current_stage = stage
    db.add(
        ActivityLog(
            user_id=user_id,
            action="Model Stage Updated",
            entity_type="model",
            entity_id=f"{model_name}:v{version}",
            level="INFO",
            details=f"Transitioned {model_name} v{version} to {stage}",
        )
    )
    db.commit()
    db.refresh(rm)
    return serialize_registered_model(rm)
