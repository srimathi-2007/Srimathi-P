import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

import joblib
import pandas as pd
from sklearn.datasets import load_iris
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier

from backend.app.core.config import DATASETS_DIR, SAVED_MODELS_DIR
from backend.app.mlflow.experiment_tracker import log_ml_run
from ml_models.evaluation.metrics import compute_classification_metrics
from ml_models.preprocessing.data_preprocessing import prepare_supervised_data


def ensure_iris_dataset() -> Path:
    csv_path = DATASETS_DIR / "iris_species.csv"
    if not csv_path.exists():
        iris = load_iris(as_frame=True)
        df = iris.frame.copy()
        df.to_csv(csv_path, index=False)
    return csv_path


def run_classification_experiment(
    experiment_name: str = "Iris Species Classification",
    algorithm: str = "random_forest",
    test_size: float = 0.2,
    random_state: int = 42,
    n_estimators: int = 100,
    max_depth: int | None = 6,
    c_param: float = 1.0,
) -> Dict[str, Any]:
    start_ts = time.perf_counter()
    start_dt = datetime.now(timezone.utc)
    dataset_path = ensure_iris_dataset()
    df = pd.read_csv(dataset_path)

    prepared = prepare_supervised_data(
        df=df,
        target_column="target",
        test_size=test_size,
        random_state=random_state,
        stratify=True,
    )

    if algorithm == "logistic_regression":
        estimator = LogisticRegression(C=c_param, max_iter=500, random_state=random_state)
        algo_label = "LogisticRegression"
        params = {
            "algorithm": algo_label,
            "C": c_param,
            "max_iter": 500,
            "test_size": test_size,
            "random_state": random_state,
        }
    elif algorithm == "decision_tree":
        estimator = DecisionTreeClassifier(max_depth=max_depth, random_state=random_state)
        algo_label = "DecisionTreeClassifier"
        params = {
            "algorithm": algo_label,
            "max_depth": max_depth if max_depth is not None else "None",
            "test_size": test_size,
            "random_state": random_state,
        }
    else:
        estimator = RandomForestClassifier(
            n_estimators=n_estimators,
            max_depth=max_depth,
            random_state=random_state,
        )
        algo_label = "RandomForestClassifier"
        params = {
            "algorithm": algo_label,
            "n_estimators": n_estimators,
            "max_depth": max_depth if max_depth is not None else "None",
            "test_size": test_size,
            "random_state": random_state,
        }

    estimator.fit(prepared["X_train"], prepared["y_train"])
    y_pred = estimator.predict(prepared["X_test"])

    eval_out = compute_classification_metrics(prepared["y_test"], y_pred)
    metrics = eval_out["metrics"]

    full_pipeline = Pipeline([("scaler", prepared["scaler"]), ("model", estimator)])
    stamp = int(time.time() * 1000)
    model_file = SAVED_MODELS_DIR / f"classification_{algorithm}_{stamp}.joblib"
    joblib.dump(full_pipeline, model_file)

    summary_file = SAVED_MODELS_DIR / f"classification_{algorithm}_{stamp}_eval.json"
    summary_payload = {
        "algorithm": algo_label,
        "dataset": "iris_species.csv",
        "features": prepared["feature_names"],
        "metrics": metrics,
        "confusion_matrix": eval_out["confusion_matrix"],
    }
    summary_file.write_text(json.dumps(summary_payload, indent=2), encoding="utf-8")

    run_name = f"{algo_label}-{stamp % 100000}"
    mlflow_meta = log_ml_run(
        experiment_name=experiment_name,
        run_name=run_name,
        params=params,
        metrics=metrics,
        tags={
            "task_type": "classification",
            "dataset": "iris_species.csv",
            "framework": "scikit-learn",
        },
        model=full_pipeline,
        artifact_files=[model_file, summary_file],
    )

    elapsed = round(time.perf_counter() - start_ts, 4)
    end_dt = datetime.now(timezone.utc)
    logs_text = (
        f"[{start_dt.isoformat()}] Loaded iris_species.csv ({len(df)} rows, {df.shape[1]} cols)\n"
        f"[{start_dt.isoformat()}] Split train={len(prepared['X_train'])} / test={len(prepared['X_test'])}\n"
        f"[{end_dt.isoformat()}] Trained {algo_label} in {elapsed:.4f}s\n"
        f"[{end_dt.isoformat()}] Logged metrics to MLflow run {mlflow_meta['run_id']}: {json.dumps(metrics)}"
    )

    return {
        "run_id": mlflow_meta["run_id"],
        "mlflow_experiment_id": mlflow_meta["experiment_id"],
        "artifact_uri": mlflow_meta["artifact_uri"],
        "run_name": run_name,
        "algorithm": algo_label,
        "task_type": "classification",
        "dataset_name": "iris_species.csv",
        "params": params,
        "metrics": metrics,
        "primary_metric_name": "accuracy",
        "primary_metric_value": metrics["accuracy"],
        "execution_time_sec": elapsed,
        "start_time": start_dt,
        "end_time": end_dt,
        "logs_text": logs_text,
        "artifacts": [
            {
                "name": model_file.name,
                "artifact_type": "joblib_model",
                "file_path": str(model_file),
                "file_size_bytes": model_file.stat().st_size,
                "metadata": {"framework": "scikit-learn", "algorithm": algo_label},
            },
            {
                "name": summary_file.name,
                "artifact_type": "evaluation_json",
                "file_path": str(summary_file),
                "file_size_bytes": summary_file.stat().st_size,
                "metadata": {"confusion_matrix": eval_out["confusion_matrix"]},
            },
        ],
    }
