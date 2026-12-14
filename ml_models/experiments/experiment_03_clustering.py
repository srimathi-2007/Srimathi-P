import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.pipeline import Pipeline

from backend.app.core.config import DATASETS_DIR, SAVED_MODELS_DIR
from backend.app.mlflow.experiment_tracker import log_ml_run
from ml_models.evaluation.metrics import compute_clustering_metrics
from ml_models.preprocessing.feature_engineering import scale_numeric_features


def ensure_clustering_dataset(n_samples: int = 600, n_centers: int = 4, random_state: int = 42) -> Path:
    csv_path = DATASETS_DIR / "customer_segments_synthetic.csv"
    X, _ = make_blobs(
        n_samples=n_samples,
        n_features=4,
        centers=n_centers,
        cluster_std=1.15,
        random_state=random_state,
    )
    df = pd.DataFrame(
        np.round(X, 4),
        columns=["annual_spend_z", "session_frequency", "avg_basket_size", "retention_index"],
    )
    df.to_csv(csv_path, index=False)
    return csv_path


def run_clustering_experiment(
    experiment_name: str = "Customer Segmentation Clustering",
    n_clusters: int = 4,
    n_samples: int = 600,
    random_state: int = 42,
    max_iter: int = 300,
) -> Dict[str, Any]:
    start_ts = time.perf_counter()
    start_dt = datetime.now(timezone.utc)
    dataset_path = ensure_clustering_dataset(
        n_samples=n_samples,
        n_centers=max(3, min(n_clusters, 6)),
        random_state=random_state,
    )
    df = pd.read_csv(dataset_path)

    X_scaled, scaler = scale_numeric_features(df)
    model = KMeans(n_clusters=n_clusters, max_iter=max_iter, n_init=10, random_state=random_state)
    labels = model.fit_predict(X_scaled)

    eval_out = compute_clustering_metrics(X_scaled, labels, float(model.inertia_))
    metrics = eval_out["metrics"]

    params = {
        "algorithm": "KMeans",
        "n_clusters": n_clusters,
        "n_samples": n_samples,
        "max_iter": max_iter,
        "n_init": 10,
        "random_state": random_state,
    }

    full_pipeline = Pipeline([("scaler", scaler), ("model", model)])
    stamp = int(time.time() * 1000)
    model_file = SAVED_MODELS_DIR / f"clustering_kmeans_{stamp}.joblib"
    joblib.dump(full_pipeline, model_file)

    unique, counts = np.unique(labels, return_counts=True)
    cluster_sizes = {f"cluster_{int(u)}": int(c) for u, c in zip(unique, counts)}

    summary_file = SAVED_MODELS_DIR / f"clustering_kmeans_{stamp}_eval.json"
    summary_payload = {
        "algorithm": "KMeans",
        "dataset": "customer_segments_synthetic.csv",
        "metrics": metrics,
        "cluster_sizes": cluster_sizes,
        "centroids": np.round(model.cluster_centers_, 4).tolist(),
    }
    summary_file.write_text(json.dumps(summary_payload, indent=2), encoding="utf-8")

    run_name = f"KMeans-k{n_clusters}-{stamp % 100000}"
    mlflow_meta = log_ml_run(
        experiment_name=experiment_name,
        run_name=run_name,
        params=params,
        metrics=metrics,
        tags={
            "task_type": "clustering",
            "dataset": "customer_segments_synthetic.csv",
            "framework": "scikit-learn",
        },
        model=full_pipeline,
        artifact_files=[model_file, summary_file],
    )

    elapsed = round(time.perf_counter() - start_ts, 4)
    end_dt = datetime.now(timezone.utc)
    logs_text = (
        f"[{start_dt.isoformat()}] Generated customer_segments_synthetic.csv ({len(df)} samples, {df.shape[1]} features)\n"
        f"[{end_dt.isoformat()}] Fitted KMeans (k={n_clusters}) in {elapsed:.4f}s\n"
        f"[{end_dt.isoformat()}] Logged metrics to MLflow run {mlflow_meta['run_id']}: {json.dumps(metrics)}"
    )

    return {
        "run_id": mlflow_meta["run_id"],
        "mlflow_experiment_id": mlflow_meta["experiment_id"],
        "artifact_uri": mlflow_meta["artifact_uri"],
        "run_name": run_name,
        "algorithm": "KMeans",
        "task_type": "clustering",
        "dataset_name": "customer_segments_synthetic.csv",
        "params": params,
        "metrics": metrics,
        "primary_metric_name": "silhouette_score",
        "primary_metric_value": metrics["silhouette_score"],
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
                "metadata": {"cluster_sizes": cluster_sizes},
            },
            {
                "name": summary_file.name,
                "artifact_type": "evaluation_json",
                "file_path": str(summary_file),
                "file_size_bytes": summary_file.stat().st_size,
                "metadata": {"cluster_sizes": cluster_sizes},
            },
        ],
    }
