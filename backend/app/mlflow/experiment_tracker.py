from pathlib import Path
from typing import Any, Dict, List, Optional

import mlflow
import mlflow.sklearn

from backend.app.core.config import ARTIFACTS_DIR
from backend.app.core.logging import logger
from backend.app.mlflow.mlflow_client import get_effective_tracking_uri, get_mlflow_client


def ensure_mlflow_experiment(name: str, tags: Optional[Dict[str, str]] = None) -> str:
    uri = get_effective_tracking_uri()
    mlflow.set_tracking_uri(uri)
    client = get_mlflow_client()
    existing = client.get_experiment_by_name(name)
    if existing:
        if existing.lifecycle_stage == "deleted":
            client.restore_experiment(existing.experiment_id)
        return existing.experiment_id
    artifact_location = (
        None
        if uri.startswith("http")
        else (ARTIFACTS_DIR / name.replace(" ", "_").lower()).as_posix()
    )
    exp_id = client.create_experiment(
        name=name,
        artifact_location=artifact_location,
        tags=tags or {},
    )
    return exp_id


def log_ml_run(
    experiment_name: str,
    run_name: str,
    params: Dict[str, Any],
    metrics: Dict[str, float],
    tags: Dict[str, str],
    model: Any,
    artifact_files: Optional[List[Path]] = None,
    registered_model_name: Optional[str] = None,
) -> Dict[str, Any]:
    uri = get_effective_tracking_uri()
    mlflow.set_tracking_uri(uri)
    exp_id = ensure_mlflow_experiment(experiment_name)

    with mlflow.start_run(experiment_id=exp_id, run_name=run_name) as run:
        for k, v in params.items():
            mlflow.log_param(k, v)
        for k, v in metrics.items():
            mlflow.log_metric(k, float(v))
        for k, v in tags.items():
            mlflow.set_tag(k, str(v))

        if artifact_files:
            for file_path in artifact_files:
                if file_path.exists():
                    mlflow.log_artifact(str(file_path), artifact_path="reports")

        try:
            mlflow.sklearn.log_model(
                sk_model=model,
                name="model",
                registered_model_name=registered_model_name,
                skops_trusted_types=["sklearn.tree._tree.Tree"],
            )
        except TypeError:
            mlflow.sklearn.log_model(
                sk_model=model,
                artifact_path="model",
                registered_model_name=registered_model_name,
            )

        run_info = run.info
        logger.info("Logged MLflow run %s in experiment %s", run_info.run_id, experiment_name)
        return {
            "run_id": run_info.run_id,
            "experiment_id": run_info.experiment_id,
            "artifact_uri": run_info.artifact_uri,
            "tracking_uri": uri,
        }


def get_mlflow_run_details(run_id: str) -> Optional[Dict[str, Any]]:
    try:
        client = get_mlflow_client()
        run = client.get_run(run_id)
        return {
            "run_id": run.info.run_id,
            "experiment_id": run.info.experiment_id,
            "status": run.info.status,
            "start_time": run.info.start_time,
            "end_time": run.info.end_time,
            "artifact_uri": run.info.artifact_uri,
            "params": dict(run.data.params),
            "metrics": dict(run.data.metrics),
            "tags": dict(run.data.tags),
        }
    except Exception as exc:
        logger.warning("Could not fetch MLflow run %s: %s", run_id, exc)
        return None
