from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.database.connection import get_db
from backend.app.database.models import ActivityLog, ExperimentRun
from backend.app.mlflow.mlflow_client import get_effective_tracking_uri, is_mlflow_server_reachable
from backend.app.utils.helpers import format_run_dict

router = APIRouter(prefix="/api/monitoring", tags=["Monitoring"])


@router.get("/status")
def monitoring_status(db: Session = Depends(get_db)):
    runs = db.query(ExperimentRun).order_by(ExperimentRun.created_at.desc()).all()
    completed = sum(1 for r in runs if r.status == "FINISHED")
    running = sum(1 for r in runs if r.status == "RUNNING")
    failed = sum(1 for r in runs if r.status == "FAILED")

    mlflow_live = is_mlflow_server_reachable(settings.MLFLOW_TRACKING_URI)
    return {
        "api_status": "healthy",
        "database_status": "connected",
        "database_engine": "SQLite" if settings.DATABASE_URL.startswith("sqlite") else "PostgreSQL",
        "mlflow_server_reachable": mlflow_live,
        "mlflow_tracking_uri": get_effective_tracking_uri(),
        "configured_mlflow_uri": settings.MLFLOW_TRACKING_URI,
        "counts": {
            "total": len(runs),
            "running": running,
            "completed": completed,
            "failed": failed,
        },
        "recent_runs": [format_run_dict(r) for r in runs[:15]],
    }


@router.get("/logs")
def monitoring_logs(
    level: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(ActivityLog)
    if level and level != "ALL":
        query = query.filter(ActivityLog.level == level.upper())
    logs = query.order_by(ActivityLog.created_at.desc()).limit(limit).all()
    return {
        "items": [
            {
                "id": log.id,
                "action": log.action,
                "entity_type": log.entity_type,
                "entity_id": log.entity_id,
                "level": log.level,
                "details": log.details,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in logs
        ]
    }
