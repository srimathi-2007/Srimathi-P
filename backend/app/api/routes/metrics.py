from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.database.models import ExperimentRun

router = APIRouter(prefix="/api/metrics", tags=["Metrics"])


@router.get("/{run_id}")
def get_run_metrics(run_id: str, db: Session = Depends(get_db)):
    run = db.query(ExperimentRun).filter(ExperimentRun.run_id == run_id).first()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Run not found.")
    return {
        "run_id": run.run_id,
        "run_name": run.run_name,
        "metrics": [
            {
                "key": m.key,
                "value": round(float(m.value), 4),
                "step": m.step,
                "timestamp": m.timestamp.isoformat() if m.timestamp else None,
            }
            for m in run.metrics
        ],
    }
