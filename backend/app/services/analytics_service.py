from collections import defaultdict
from typing import Any, Dict, List

from sqlalchemy.orm import Session

from backend.app.database.models import Experiment, ExperimentRun, RegisteredModel
from backend.app.utils.helpers import format_run_dict


def get_analytics_metrics(db: Session) -> Dict[str, Any]:
    runs = db.query(ExperimentRun).order_by(ExperimentRun.created_at.asc()).all()
    formatted = [format_run_dict(r) for r in runs]

    classification_runs = [r for r in formatted if r["task_type"] == "classification"]
    regression_runs = [r for r in formatted if r["task_type"] == "regression"]
    clustering_runs = [r for r in formatted if r["task_type"] == "clustering"]

    accuracy_trends = [
        {
            "run_name": r["run_name"],
            "algorithm": r["algorithm"],
            "accuracy": r["metrics"].get("accuracy", 0.0),
            "precision": r["metrics"].get("precision", 0.0),
            "recall": r["metrics"].get("recall", 0.0),
            "f1_score": r["metrics"].get("f1_score", 0.0),
            "duration": r["execution_time_sec"],
            "timestamp": r["created_at"],
        }
        for r in classification_runs
    ]

    regression_trends = [
        {
            "run_name": r["run_name"],
            "algorithm": r["algorithm"],
            "r2_score": r["metrics"].get("r2_score", 0.0),
            "rmse": r["metrics"].get("rmse", 0.0),
            "mae": r["metrics"].get("mae", 0.0),
            "duration": r["execution_time_sec"],
            "timestamp": r["created_at"],
        }
        for r in regression_runs
    ]

    clustering_trends = [
        {
            "run_name": r["run_name"],
            "algorithm": r["algorithm"],
            "silhouette_score": r["metrics"].get("silhouette_score", 0.0),
            "inertia": r["metrics"].get("inertia", 0.0),
            "duration": r["execution_time_sec"],
            "timestamp": r["created_at"],
        }
        for r in clustering_runs
    ]

    daily_counts: Dict[str, int] = defaultdict(int)
    for r in formatted:
        day = (r["created_at"] or "")[:10]
        if day:
            daily_counts[day] += 1

    timeline = [{"date": d, "runs": c} for d, c in sorted(daily_counts.items())]

    return {
        "classification_trends": accuracy_trends,
        "regression_trends": regression_trends,
        "clustering_trends": clustering_trends,
        "duration_by_run": [
            {
                "run_name": r["run_name"],
                "algorithm": r["algorithm"],
                "task_type": r["task_type"],
                "execution_time_sec": r["execution_time_sec"],
                "score": r["primary_metric_value"],
            }
            for r in formatted
        ],
        "activity_timeline": timeline,
    }


def get_performance_leaderboard(db: Session) -> Dict[str, Any]:
    runs = db.query(ExperimentRun).order_by(ExperimentRun.primary_metric_value.desc()).all()
    experiments = db.query(Experiment).all()
    models = db.query(RegisteredModel).all()

    leaderboard = [format_run_dict(r) for r in runs]
    algo_groups: Dict[str, List[float]] = defaultdict(list)
    for r in runs:
        algo_groups[r.algorithm].append(float(r.primary_metric_value))

    distribution = [
        {
            "algorithm": algo,
            "run_count": len(vals),
            "avg_score": round(sum(vals) / len(vals), 4),
            "max_score": round(max(vals), 4),
            "min_score": round(min(vals), 4),
        }
        for algo, vals in algo_groups.items()
    ]

    return {
        "leaderboard": leaderboard,
        "algorithm_distribution": distribution,
        "totals": {
            "experiments": len(experiments),
            "runs": len(runs),
            "registered_models": len(models),
        },
    }
