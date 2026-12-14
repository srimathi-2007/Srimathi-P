import pandas as pd
from sklearn.preprocessing import StandardScaler


def scale_numeric_features(X_train: pd.DataFrame, X_test: pd.DataFrame | None = None):
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    if X_test is not None:
        X_test_scaled = scaler.transform(X_test)
        return X_train_scaled, X_test_scaled, scaler
    return X_train_scaled, scaler
