import json
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from backend.app.database.models import ActivityLog, Experiment, ExperimentRun
from backend.app.mlflow.experiment_tracker import ensure_mlflow_experiment
from backend.app.utils.helpers import safe_json_loads


def serialize_experiment(exp: Experiment) -> Dict[str, Any]:
    runs: List[ExperimentRun] = exp.runs or []
    best_metric_name = None
    best_metric_value = None
    if runs:
        best_run = max(runs, key=lambda r: r.primary_metric_value)
        best_metric_name = best_run.primary_metric_name
        best_metric_value = round(float(best_run.primary_metric_value), 4)

    return {
        "id": exp.id,
        "mlflow_experiment_id": exp.mlflow_experiment_id,
        "name": exp.name,
        "description": exp.description,
        "problem_type": exp.problem_type,
        "status": exp.status,
        "tags": safe_json_loads(exp.tags_json, {}),
        "run_count": len(runs),
        "best_metric_name": best_metric_name,
        "best_metric_value": best_metric_value,
        "created_at": exp.created_at.isoformat() if exp.created_at else None,
        "updated_at": exp.updated_at.isoformat() if exp.updated_at else None,
    }


def list_experiments(
    db: Session,
    search: Optional[str] = None,
    problem_type: Optional[str] = None,
    status_filter: Optional[str] = None,
) -> List[Dict[str, Any]]:
    query = db.query(Experiment)
    if problem_type and problem_type != "all":
        query = query.filter(Experiment.problem_type == problem_type)
    if status_filter and status_filter != "all":
        query = query.filter(Experiment.status == status_filter)
    items = query.order_by(Experiment.updated_at.desc()).all()
    if search:
        term = search.lower().strip()
        items = [
            e for e in items
            if term in e.name.lower() or term in (e.description or "").lower()
        ]
    return [serialize_experiment(e) for e in items]


def create_experiment(
    db: Session,
    name: str,
    description: str,
    problem_type: str,
    tags: Dict[str, str],
    user_id: Optional[int] = None,
) -> Dict[str, Any]:
    existing = db.query(Experiment).filter(Experiment.name == name).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Experiment '{name}' already exists.",
        )
    mlflow_exp_id = ensure_mlflow_experiment(name, tags=tags)
    exp = Experiment(
        mlflow_experiment_id=mlflow_exp_id,
        name=name,
        description=description,
        problem_type=problem_type,
        status="Active",
        tags_json=json.dumps(tags or {}),
        owner_id=user_id,
    )
    db.add(exp)
    db.flush()
    db.add(
        ActivityLog(
            user_id=user_id,
            action="Experiment Created",
            entity_type="experiment",
            entity_id=str(exp.id),
            level="INFO",
            details=f"Created {problem_type} experiment '{name}' (MLflow ID: {mlflow_exp_id})",
        )
    )
    db.commit()
    db.refresh(exp)
    return serialize_experiment(exp)


def get_experiment_detail(db: Session, experiment_id: int) -> Dict[str, Any]:
    exp = db.query(Experiment).filter(Experiment.id == experiment_id).first()
    if not exp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found.")
    from backend.app.utils.helpers import format_run_dict

    data = serialize_experiment(exp)
    runs = sorted(exp.runs or [], key=lambda r: r.created_at, reverse=True)
    data["runs"] = [format_run_dict(r) for r in runs]
    best_run = max(runs, key=lambda r: r.primary_metric_value) if runs else None
    data["best_run"] = format_run_dict(best_run) if best_run else None
    return data


def delete_experiment(db: Session, experiment_id: int, user_id: Optional[int] = None) -> Dict[str, Any]:
    exp = db.query(Experiment).filter(Experiment.id == experiment_id).first()
    if not exp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found.")
    exp_name = exp.name
    db.delete(exp)
    db.add(
        ActivityLog(
            user_id=user_id,
            action="Experiment Deleted",
            entity_type="experiment",
            entity_id=str(experiment_id),
            level="WARNING",
            details=f"Deleted experiment '{exp_name}'",
        )
    )
    db.commit()
    return {"deleted": True, "id": experiment_id, "name": exp_name}
