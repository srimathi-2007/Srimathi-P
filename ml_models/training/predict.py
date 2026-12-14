import joblib
import numpy as np


def predict_from_joblib(model_path: str, features: list[list[float]]):
    model = joblib.load(model_path)
    arr = np.asarray(features, dtype=float)
    return model.predict(arr).tolist()
