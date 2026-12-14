from typing import Any, Dict, List

import mlflow

from backend.app.core.logging import logger
from backend.app.mlflow.mlflow_client import get_effective_tracking_uri, get_mlflow_client


def register_run_model(
    run_id: str,
    model_name: str,
    description: str = "",
    stage: str = "Staging",
) -> Dict[str, Any]:
    uri = get_effective_tracking_uri()
    mlflow.set_tracking_uri(uri)
    client = get_mlflow_client()

    model_uri = f"runs:/{run_id}/model"
    try:
        client.get_registered_model(model_name)
    except Exception:
        client.create_registered_model(name=model_name, description=description or None)

    try:
        mv = client.create_model_version(
            name=model_name,
            source=model_uri,
            run_id=run_id,
            description=description or None,
        )
    except Exception:
        mv = mlflow.register_model(model_uri=model_uri, name=model_name)

    if stage and stage != "None":
        try:
            client.transition_model_version_stage(
                name=model_name,
                version=mv.version,
                stage=stage,
                archive_existing_versions=(stage == "Production"),
            )
        except Exception as exc:
            logger.warning("Stage transition warning for %s v%s: %s", model_name, mv.version, exc)

    if description:
        try:
            client.update_model_version(name=model_name, version=mv.version, description=description)
        except Exception:
            pass

    return {
        "name": model_name,
        "version": int(mv.version),
        "run_id": run_id,
        "model_uri": model_uri,
        "stage": stage,
    }


def transition_model_stage(model_name: str, version: int, stage: str) -> Dict[str, Any]:
    client = get_mlflow_client()
    try:
        client.transition_model_version_stage(
            name=model_name,
            version=str(version),
            stage=stage,
            archive_existing_versions=(stage == "Production"),
        )
    except Exception as exc:
        logger.warning("MLflow stage transition fallback for %s v%s: %s", model_name, version, exc)
    return {"name": model_name, "version": version, "stage": stage}


def list_mlflow_registered_models() -> List[Dict[str, Any]]:
    client = get_mlflow_client()
    results = []
    try:
        for rm in client.search_registered_models():
            versions = [
                {
                    "version": int(v.version),
                    "stage": v.current_stage,
                    "run_id": v.run_id,
                    "status": v.status,
                }
                for v in (rm.latest_versions or [])
            ]
            results.append(
                {
                    "name": rm.name,
                    "description": rm.description or "",
                    "latest_versions": versions,
                }
            )
    except Exception as exc:
        logger.warning("Failed listing MLflow registered models: %s", exc)
    return results
