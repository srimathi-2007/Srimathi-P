from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.database.models import ActivityLog, Experiment, ExperimentRun, RegisteredModel
from backend.app.utils.helpers import format_run_dict

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    experiments = db.query(Experiment).all()
    runs = db.query(ExperimentRun).order_by(ExperimentRun.created_at.desc()).all()
    models = db.query(RegisteredModel).all()

    clf_runs = [r for r in runs if r.task_type == "classification"]
    best_accuracy = max((r.primary_metric_value for r in clf_runs), default=0.0)
    active_experiments = sum(1 for e in experiments if e.status == "Active")

    performance_chart = [
        {
            "name": r.run_name,
            "algorithm": r.algorithm,
            "task_type": r.task_type,
            "score": round(float(r.primary_metric_value), 4),
            "metric": r.primary_metric_name,
            "duration": round(float(r.execution_time_sec), 4),
        }
        for r in reversed(runs[:12])
    ]

    day_counts: dict[str, dict[str, int]] = defaultdict(lambda: {"classification": 0, "regression": 0, "clustering": 0, "total": 0})
    for r in runs:
        day = r.created_at.strftime("%Y-%m-%d") if r.created_at else "Today"
        day_counts[day][r.task_type] = day_counts[day].get(r.task_type, 0) + 1
        day_counts[day]["total"] += 1

    weekly_activity = [
        {"date": d, **counts}
        for d, counts in sorted(day_counts.items())
    ]

    recent_experiments = []
    for exp in sorted(experiments, key=lambda e: e.updated_at, reverse=True)[:5]:
        exp_runs = exp.runs or []
        best = max(exp_runs, key=lambda r: r.primary_metric_value) if exp_runs else None
        recent_experiments.append(
            {
                "id": exp.id,
                "name": exp.name,
                "problem_type": exp.problem_type,
                "status": exp.status,
                "run_count": len(exp_runs),
                "best_metric_name": best.primary_metric_name if best else None,
                "best_metric_value": round(float(best.primary_metric_value), 4) if best else None,
                "updated_at": exp.updated_at.isoformat() if exp.updated_at else None,
            }
        )

    best_overall = max(runs, key=lambda r: r.primary_metric_value) if runs else None

    return {
        "total_experiments": len(experiments),
        "total_runs": len(runs),
        "total_registered_models": len(models),
        "best_model_accuracy": round(float(best_accuracy), 4),
        "active_experiments": active_experiments,
        "best_run": format_run_dict(best_overall) if best_overall else None,
        "performance_chart": performance_chart,
        "weekly_activity": weekly_activity,
        "recent_experiments": recent_experiments,
    }


@router.get("/recent-activity")
def recent_activity(limit: int = 15, db: Session = Depends(get_db)):
    logs = (
        db.query(ActivityLog)
        .order_by(ActivityLog.created_at.desc())
        .limit(min(max(limit, 1), 100))
        .all()
    )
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
