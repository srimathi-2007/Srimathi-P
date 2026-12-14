import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[3]
DATABASE_DIR = BASE_DIR / "database"
MLFLOW_DIR = BASE_DIR / "mlflow"
ML_MODELS_DIR = BASE_DIR / "ml_models"
DATASETS_DIR = ML_MODELS_DIR / "datasets"
SAVED_MODELS_DIR = ML_MODELS_DIR / "saved_models"
ARTIFACTS_DIR = MLFLOW_DIR / "artifacts"

for directory in [DATABASE_DIR, MLFLOW_DIR, DATASETS_DIR, SAVED_MODELS_DIR, ARTIFACTS_DIR]:
    directory.mkdir(parents=True, exist_ok=True)


class Settings:
    PROJECT_NAME: str = "StrataML — MLflow Experiment Tracking Platform"
    API_V1_PREFIX: str = "/api"
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{(DATABASE_DIR / 'mlops_platform.db').as_posix()}",
    )
    MLFLOW_TRACKING_URI: str = os.getenv("MLFLOW_TRACKING_URI", "http://127.0.0.1:5000")
    MLFLOW_BACKEND_STORE_URI: str = os.getenv(
        "MLFLOW_BACKEND_STORE_URI",
        f"sqlite:///{(MLFLOW_DIR / 'mlflow.db').as_posix()}",
    )
    MLFLOW_ARTIFACT_ROOT: str = os.getenv(
        "MLFLOW_ARTIFACT_ROOT",
        ARTIFACTS_DIR.as_posix(),
    )
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY") or secrets.token_urlsafe(32)
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720
    ALLOWED_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv("ALLOWED_ORIGINS", "http://127.0.0.1:3000,http://localhost:3000").split(",")
        if origin.strip()
    ]


settings = Settings()
