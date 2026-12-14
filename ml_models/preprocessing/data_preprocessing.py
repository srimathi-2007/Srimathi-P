from sklearn.model_selection import train_test_split

from ml_models.preprocessing.data_cleaning import clean_dataframe
from ml_models.preprocessing.feature_engineering import scale_numeric_features


def prepare_supervised_data(df, target_column: str, test_size: float = 0.2, random_state: int = 42, stratify: bool = False):
    cleaned = clean_dataframe(df)
    X = cleaned.drop(columns=[target_column])
    y = cleaned[target_column]
    strat = y if stratify else None
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=strat
    )
    X_train_scaled, X_test_scaled, scaler = scale_numeric_features(X_train, X_test)
    return {
        "X_train": X_train_scaled,
        "X_test": X_test_scaled,
        "y_train": y_train,
        "y_test": y_test,
        "feature_names": list(X.columns),
        "scaler": scaler,
    }
