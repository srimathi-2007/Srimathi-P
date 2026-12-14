import json
from typing import Any, Dict


def safe_json_loads(raw: str | None, default: Any = None) -> Any:
    if not raw:
        return default if default is not None else {}
    try:
        return json.loads(raw)
    except Exception:
        return default if default is not None else {}


def format_run_dict(run) -> Dict[str, Any]:
    params = {p.key: p.value for p in run.parameters}
    metrics = {m.key: round(float(m.value), 4) for m in run.metrics}
    return {
        "id": run.id,
        "run_id": run.run_id,
        "experiment_id": run.experiment_id,
        "experiment_name": run.experiment.name if run.experiment else "",
        "run_name": run.run_name,
        "algorithm": run.algorithm,
        "task_type": run.task_type,
        "dataset_name": run.dataset_name,
        "status": run.status,
        "execution_time_sec": round(float(run.execution_time_sec), 4),
        "primary_metric_name": run.primary_metric_name,
        "primary_metric_value": round(float(run.primary_metric_value), 4),
        "parameters": params,
        "metrics": metrics,
        "tags": safe_json_loads(run.tags_json, {}),
        "logs_text": run.logs_text,
        "artifact_uri": run.artifact_uri,
        "artifacts": [
            {
                "id": a.id,
                "name": a.name,
                "artifact_type": a.artifact_type,
                "file_path": a.file_path,
                "file_size_bytes": a.file_size_bytes,
                "metadata": safe_json_loads(a.metadata_json, {}),
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in run.artifacts
        ],
        "start_time": run.start_time.isoformat() if run.start_time else None,
        "end_time": run.end_time.isoformat() if run.end_time else None,
        "created_at": run.created_at.isoformat() if run.created_at else None,
    }
