import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from backend.app.database.models import (
    ActivityLog,
    Artifact,
    Experiment,
    ExperimentRun,
    Metric,
    Parameter,
)
from backend.app.mlflow.experiment_tracker import ensure_mlflow_experiment
from backend.app.utils.helpers import format_run_dict
from ml_models.training.train import execute_training_pipeline


def _resolve_or_create_experiment(
    db: Session,
    experiment_id: Optional[int],
    experiment_name: Optional[str],
    default_name: str,
    problem_type: str,
) -> Experiment:
    if experiment_id:
        exp = db.query(Experiment).filter(Experiment.id == experiment_id).first()
        if exp:
            return exp
    target_name = (experiment_name or default_name).strip()
    exp = db.query(Experiment).filter(Experiment.name == target_name).first()
    if exp:
        return exp
    mlflow_id = ensure_mlflow_experiment(target_name)
    exp = Experiment(
        mlflow_experiment_id=mlflow_id,
        name=target_name,
        description=f"Automated MLflow tracking experiment for {problem_type} workloads.",
        problem_type=problem_type,
        status="Active",
        tags_json=json.dumps({"task": problem_type}),
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


def trigger_ml_training(
    db: Session,
    task_type: str,
    payload: Dict[str, Any],
    user_id: Optional[int] = None,
) -> Dict[str, Any]:
    default_names = {
        "classification": "Iris Species Classification",
        "regression": "California Housing Regression",
        "clustering": "Customer Segmentation Clustering",
    }
    exp = _resolve_or_create_experiment(
        db=db,
        experiment_id=payload.pop("experiment_id", None),
        experiment_name=payload.pop("experiment_name", None),
        default_name=default_names[task_type],
        problem_type=task_type,
    )

    try:
        result = execute_training_pipeline(task_type, experiment_name=exp.name, **payload)
    except Exception as exc:
        db.add(
            ActivityLog(
                user_id=user_id,
                action="Training Failed",
                entity_type="experiment",
                entity_id=str(exp.id),
                level="ERROR",
                details=f"{task_type} training failed: {exc}",
            )
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"ML training execution failed: {exc}",
        ) from exc

    run_record = ExperimentRun(
        run_id=result["run_id"],
        experiment_id=exp.id,
        run_name=result["run_name"],
        algorithm=result["algorithm"],
        task_type=result["task_type"],
        dataset_name=result["dataset_name"],
        status="FINISHED",
        execution_time_sec=result["execution_time_sec"],
        primary_metric_name=result["primary_metric_name"],
        primary_metric_value=result["primary_metric_value"],
        tags_json=json.dumps({"dataset": result["dataset_name"], "algorithm": result["algorithm"]}),
        logs_text=result["logs_text"],
        artifact_uri=result["artifact_uri"],
        start_time=result["start_time"],
        end_time=result["end_time"],
    )
    db.add(run_record)
    db.flush()

    for k, v in result["params"].items():
        db.add(Parameter(run_id=run_record.id, key=str(k), value=str(v)))

    for k, v in result["metrics"].items():
        db.add(Metric(run_id=run_record.id, key=str(k), value=float(v), step=0))

    for art in result["artifacts"]:
        db.add(
            Artifact(
                run_id=run_record.id,
                mlflow_run_id=result["run_id"],
                name=art["name"],
                artifact_type=art["artifact_type"],
                file_path=art["file_path"],
                file_size_bytes=art["file_size_bytes"],
                metadata_json=json.dumps(art.get("metadata", {})),
            )
        )

    exp.updated_at = datetime.now(timezone.utc)
    db.add(
        ActivityLog(
            user_id=user_id,
            action="Model Run Completed",
            entity_type="run",
            entity_id=result["run_id"],
            level="INFO",
            details=(
                f"{result['algorithm']} logged to '{exp.name}' "
                f"({result['primary_metric_name']}={result['primary_metric_value']:.4f})"
            ),
        )
    )
    db.commit()
    db.refresh(run_record)
    return format_run_dict(run_record)


def list_runs(
    db: Session,
    experiment_id: Optional[int] = None,
    task_type: Optional[str] = None,
    search: Optional[str] = None,
) -> List[Dict[str, Any]]:
    query = db.query(ExperimentRun)
    if experiment_id:
        query = query.filter(ExperimentRun.experiment_id == experiment_id)
    if task_type and task_type != "all":
        query = query.filter(ExperimentRun.task_type == task_type)
    runs = query.order_by(ExperimentRun.created_at.desc()).all()
    if search:
        term = search.lower().strip()
        runs = [
            r for r in runs
            if term in r.run_name.lower()
            or term in r.algorithm.lower()
            or term in r.run_id.lower()
        ]
    return [format_run_dict(r) for r in runs]


def get_run_by_id(db: Session, run_id: str) -> Dict[str, Any]:
    run = db.query(ExperimentRun).filter(ExperimentRun.run_id == run_id).first()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment run not found.")
    return format_run_dict(run)


def compare_runs(db: Session, run_ids: List[str]) -> Dict[str, Any]:
    runs = db.query(ExperimentRun).filter(ExperimentRun.run_id.in_(run_ids)).all()
    if len(runs) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least 2 valid run IDs are required for comparison.",
        )

    formatted = [format_run_dict(r) for r in runs]
    all_param_keys = sorted({k for r in formatted for k in r["parameters"].keys()})
    all_metric_keys = sorted({k for r in formatted for k in r["metrics"].keys()})

    param_diffs = {}
    for key in all_param_keys:
        vals = [r["parameters"].get(key, "—") for r in formatted]
        param_diffs[key] = {
            "values": {r["run_id"]: r["parameters"].get(key, "—") for r in formatted},
            "differs": len(set(vals)) > 1,
        }

    best_run = max(formatted, key=lambda r: r["primary_metric_value"])
    return {
        "runs": formatted,
        "parameter_keys": all_param_keys,
        "metric_keys": all_metric_keys,
        "parameter_diffs": param_diffs,
        "best_run_id": best_run["run_id"],
        "best_algorithm": best_run["algorithm"],
        "best_metric_name": best_run["primary_metric_name"],
        "best_metric_value": best_run["primary_metric_value"],
    }
