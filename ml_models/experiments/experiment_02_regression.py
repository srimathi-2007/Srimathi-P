import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline

from backend.app.core.config import DATASETS_DIR, SAVED_MODELS_DIR
from backend.app.mlflow.experiment_tracker import log_ml_run
from ml_models.evaluation.metrics import compute_regression_metrics
from ml_models.preprocessing.data_preprocessing import prepare_supervised_data


def ensure_housing_dataset() -> Path:
    csv_path = DATASETS_DIR / "california_housing.csv"
    if not csv_path.exists():
        rng = np.random.default_rng(42)
        n = 1500
        med_inc = rng.lognormal(mean=1.25, sigma=0.45, size=n).clip(0.5, 15.0)
        house_age = rng.integers(2, 53, size=n).astype(float)
        ave_rooms = (med_inc * 0.65 + rng.normal(3.2, 0.85, size=n)).clip(2.0, 12.0)
        ave_bedrms = (ave_rooms * 0.21 + rng.normal(0.0, 0.08, size=n)).clip(0.7, 3.5)
        population = rng.integers(120, 4800, size=n).astype(float)
        ave_occup = rng.normal(2.9, 0.6, size=n).clip(1.2, 6.0)
        latitude = rng.uniform(32.5, 41.8, size=n)
        longitude = rng.uniform(-124.2, -114.3, size=n)

        coastal_bonus = np.maximum(0.0, (-118.0 - longitude) * 0.14)
        non_linear_income = 0.42 * med_inc + 0.035 * (med_inc ** 2)
        target = (
            non_linear_income
            + 0.012 * house_age
            + 0.08 * ave_rooms
            - 0.15 * ave_occup
            + coastal_bonus
            + rng.normal(0.0, 0.28, size=n)
        ).clip(0.35, 5.0)

        df = pd.DataFrame(
            {
                "MedInc": np.round(med_inc, 4),
                "HouseAge": np.round(house_age, 1),
                "AveRooms": np.round(ave_rooms, 4),
                "AveBedrms": np.round(ave_bedrms, 4),
                "Population": np.round(population, 1),
                "AveOccup": np.round(ave_occup, 4),
                "Latitude": np.round(latitude, 4),
                "Longitude": np.round(longitude, 4),
                "MedHouseVal": np.round(target, 4),
            }
        )
        df.to_csv(csv_path, index=False)
    return csv_path


def run_regression_experiment(
    experiment_name: str = "California Housing Regression",
    algorithm: str = "random_forest_regressor",
    test_size: float = 0.2,
    random_state: int = 42,
    n_estimators: int = 120,
    max_depth: int | None = 10,
) -> Dict[str, Any]:
    start_ts = time.perf_counter()
    start_dt = datetime.now(timezone.utc)
    dataset_path = ensure_housing_dataset()
    df = pd.read_csv(dataset_path)

    prepared = prepare_supervised_data(
        df=df,
        target_column="MedHouseVal",
        test_size=test_size,
        random_state=random_state,
        stratify=False,
    )

    if algorithm == "linear_regression":
        estimator = LinearRegression()
        algo_label = "LinearRegression"
        params = {
            "algorithm": algo_label,
            "fit_intercept": True,
            "test_size": test_size,
            "random_state": random_state,
        }
    else:
        estimator = RandomForestRegressor(
            n_estimators=n_estimators,
            max_depth=max_depth,
            random_state=random_state,
            n_jobs=-1,
        )
        algo_label = "RandomForestRegressor"
        params = {
            "algorithm": algo_label,
            "n_estimators": n_estimators,
            "max_depth": max_depth if max_depth is not None else "None",
            "test_size": test_size,
            "random_state": random_state,
        }

    estimator.fit(prepared["X_train"], prepared["y_train"])
    y_pred = estimator.predict(prepared["X_test"])

    eval_out = compute_regression_metrics(prepared["y_test"], y_pred)
    metrics = eval_out["metrics"]

    full_pipeline = Pipeline([("scaler", prepared["scaler"]), ("model", estimator)])
    stamp = int(time.time() * 1000)
    model_file = SAVED_MODELS_DIR / f"regression_{algorithm}_{stamp}.joblib"
    joblib.dump(full_pipeline, model_file)

    summary_file = SAVED_MODELS_DIR / f"regression_{algorithm}_{stamp}_eval.json"
    summary_payload = {
        "algorithm": algo_label,
        "dataset": "california_housing.csv",
        "features": prepared["feature_names"],
        "metrics": metrics,
        "sample_residuals": eval_out["sample_residuals"],
    }
    summary_file.write_text(json.dumps(summary_payload, indent=2), encoding="utf-8")

    run_name = f"{algo_label}-{stamp % 100000}"
    mlflow_meta = log_ml_run(
        experiment_name=experiment_name,
        run_name=run_name,
        params=params,
        metrics=metrics,
        tags={
            "task_type": "regression",
            "dataset": "california_housing.csv",
            "framework": "scikit-learn",
        },
        model=full_pipeline,
        artifact_files=[model_file, summary_file],
    )

    elapsed = round(time.perf_counter() - start_ts, 4)
    end_dt = datetime.now(timezone.utc)
    logs_text = (
        f"[{start_dt.isoformat()}] Loaded california_housing.csv ({len(df)} rows, {df.shape[1]} cols)\n"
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
        "task_type": "regression",
        "dataset_name": "california_housing.csv",
        "params": params,
        "metrics": metrics,
        "primary_metric_name": "r2_score",
        "primary_metric_value": metrics["r2_score"],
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
                "metadata": {"sample_residuals_count": len(eval_out["sample_residuals"])},
            },
        ],
    }
