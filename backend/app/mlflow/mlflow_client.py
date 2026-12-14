import urllib.request
from typing import Optional

import mlflow
from mlflow.tracking import MlflowClient

from backend.app.core.config import settings
from backend.app.core.logging import logger


def is_mlflow_server_reachable(uri: Optional[str] = None, timeout: float = 1.5) -> bool:
    target = (uri or settings.MLFLOW_TRACKING_URI).rstrip("/")
    if not target.startswith("http"):
        return True
    try:
        with urllib.request.urlopen(f"{target}/health", timeout=timeout) as resp:
            return resp.status == 200
    except Exception:
        return False


def get_effective_tracking_uri() -> str:
    if is_mlflow_server_reachable(settings.MLFLOW_TRACKING_URI):
        return settings.MLFLOW_TRACKING_URI
    logger.warning(
        "MLflow HTTP server not reachable at %s; falling back to local SQLite MLflow backend store.",
        settings.MLFLOW_TRACKING_URI,
    )
    return settings.MLFLOW_BACKEND_STORE_URI


def get_mlflow_client() -> MlflowClient:
    uri = get_effective_tracking_uri()
    mlflow.set_tracking_uri(uri)
    return MlflowClient(tracking_uri=uri)
