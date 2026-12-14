import math
from typing import Any, Dict

import numpy as np
from sklearn.metrics import (
    accuracy_score,
    calinski_harabasz_score,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    silhouette_score,
)


def compute_classification_metrics(y_true, y_pred) -> Dict[str, Any]:
    return {
        "metrics": {
            "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
            "precision": round(float(precision_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
            "recall": round(float(recall_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
            "f1_score": round(float(f1_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        },
        "confusion_matrix": confusion_matrix(y_true, y_pred).tolist(),
    }


def compute_regression_metrics(y_true, y_pred) -> Dict[str, Any]:
    mae = float(mean_absolute_error(y_true, y_pred))
    mse = float(mean_squared_error(y_true, y_pred))
    rmse = math.sqrt(mse)
    r2 = float(r2_score(y_true, y_pred))
    residuals = (np.asarray(y_true) - np.asarray(y_pred))[:30].round(4).tolist()
    return {
        "metrics": {
            "mae": round(mae, 4),
            "mse": round(mse, 4),
            "rmse": round(rmse, 4),
            "r2_score": round(r2, 4),
        },
        "sample_residuals": residuals,
    }


def compute_clustering_metrics(X_scaled, labels, inertia: float) -> Dict[str, Any]:
    sil = float(silhouette_score(X_scaled, labels))
    ch = float(calinski_harabasz_score(X_scaled, labels))
    return {
        "metrics": {
            "silhouette_score": round(sil, 4),
            "inertia": round(float(inertia), 4),
            "calinski_harabasz_score": round(ch, 4),
        }
    }
