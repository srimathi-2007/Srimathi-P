import json
from pathlib import Path

import pandas as pd
from sqlalchemy.orm import Session

from backend.app.database.models import ActivityLog, Dataset, ExperimentRun, RegisteredModel
from backend.app.services.model_service import register_model_from_run
from backend.app.services.tracking_service import trigger_ml_training
from ml_models.experiments.experiment_01_classification import ensure_iris_dataset
from ml_models.experiments.experiment_02_regression import ensure_housing_dataset
from ml_models.experiments.experiment_03_clustering import ensure_clustering_dataset


def _register_dataset_record(db: Session, name: str, path: Path):
    existing = db.query(Dataset).filter(Dataset.filename == path.name).first()
    if existing:
        return existing
    df = pd.read_csv(path)
    missing_summary = {col: int(df[col].isna().sum()) for col in df.columns}
    preview = df.head(10).fillna("").to_dict(orient="records")
    ds = Dataset(
        name=name,
        filename=path.name,
        file_path=str(path),
        file_size_bytes=path.stat().st_size,
        row_count=int(df.shape[0]),
        column_count=int(df.shape[1]),
        missing_values_count=int(sum(missing_summary.values())),
        columns_json=json.dumps(list(df.columns)),
        missing_summary_json=json.dumps(missing_summary),
        preview_json=json.dumps(preview),
    )
    db.add(ds)
    db.flush()
    return ds


def seed_initial_platform_data(db: Session):
    iris_path = ensure_iris_dataset()
    housing_path = ensure_housing_dataset()
    cluster_path = ensure_clustering_dataset()

    _register_dataset_record(db, "Iris Species Dataset", iris_path)
    _register_dataset_record(db, "California Housing Dataset", housing_path)
    _register_dataset_record(db, "Customer Segments Synthetic", cluster_path)
    db.commit()

    if db.query(ExperimentRun).count() > 0:
        return

    clf_runs = []
    for algo_cfg in [
        {"algorithm": "logistic_regression", "c_param": 1.0, "test_size": 0.2, "random_state": 42},
        {"algorithm": "decision_tree", "max_depth": 4, "test_size": 0.2, "random_state": 42},
        {"algorithm": "random_forest", "n_estimators": 120, "max_depth": 6, "test_size": 0.2, "random_state": 42},
    ]:
        clf_runs.append(
            trigger_ml_training(
                db=db,
                task_type="classification",
                payload={"experiment_name": "Iris Species Classification", **algo_cfg},
            )
        )

    reg_runs = []
    for reg_cfg in [
        {"algorithm": "linear_regression", "test_size": 0.2, "random_state": 42},
        {"algorithm": "random_forest_regressor", "n_estimators": 120, "max_depth": 10, "test_size": 0.2, "random_state": 42},
    ]:
        reg_runs.append(
            trigger_ml_training(
                db=db,
                task_type="regression",
                payload={"experiment_name": "California Housing Regression", **reg_cfg},
            )
        )

    for k in [3, 4]:
        trigger_ml_training(
            db=db,
            task_type="clustering",
            payload={
                "experiment_name": "Customer Segmentation Clustering",
                "n_clusters": k,
                "n_samples": 600,
                "random_state": 42,
            },
        )

    if db.query(RegisteredModel).count() == 0:
        best_clf = max(clf_runs, key=lambda r: r["primary_metric_value"])
        register_model_from_run(
            db=db,
            run_id=best_clf["run_id"],
            model_name="iris-species-classifier",
            description="Production Iris classifier selected by highest weighted F1 & accuracy.",
            stage="Production",
        )
        best_reg = max(reg_runs, key=lambda r: r["primary_metric_value"])
        register_model_from_run(
            db=db,
            run_id=best_reg["run_id"],
            model_name="california-housing-pricer",
            description="Housing valuation regressor optimized for R2 score and RMSE.",
            stage="Staging",
        )

    db.add(
        ActivityLog(
            action="Platform Initialized",
            entity_type="system",
            entity_id="seed",
            level="INFO",
            details="Seeded 3 ML experiments, 7 real Scikit-learn runs, artifacts, and 2 MLflow registered models.",
        )
    )
    db.commit()
