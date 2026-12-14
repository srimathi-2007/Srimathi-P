# StrataML Architecture

## System Topology

1. **Unified Gateway (`server.ts`, Port 3000)**
   - Serves the React + Vite frontend (`/`).
   - Supervises child processes for the **MLflow Tracking Server** (`127.0.0.1:5000`) and **FastAPI Backend** (`127.0.0.1:8001`).
   - Proxies all `/api/*` HTTP requests directly to FastAPI on port `8001`.

2. **FastAPI Service (`backend/app/main.py`, Port 8001)**
   - **API Routes**: Modular routers for `auth`, `dashboard`, `experiments`, `runs`, `metrics`, `models`, `registry`, `analytics`, `datasets`, `artifacts`, `reports`, and `monitoring`.
   - **Services Layer**: Orchestrates Scikit-learn training pipelines, logs parameters/metrics/artifacts into both SQLAlchemy and MLflow, compiles PDF/CSV benchmark reports, and manages stage transitions.
   - **Security**: `hashlib.scrypt` salted password hashing, HMAC-SHA256 JWT bearer tokens (stored in client memory), confined path resolution for artifact downloads and dataset uploads, and parameterized SQLAlchemy queries.

3. **MLflow Tracking & Registry (`mlflow/`, Port 5000)**
   - Uses SQLite backend store (`mlflow/mlflow.db`) and `--default-artifact-root ./mlflow/artifacts`.
   - Logs Scikit-learn estimators via `mlflow.sklearn.log_model` and registers models in the MLflow Model Registry.

4. **Relational Database (`database/`)**
   - Normalized 10-table schema (`users`, `experiments`, `experiment_runs`, `parameters`, `metrics`, `registered_models`, `model_versions`, `datasets`, `artifacts`, `activity_logs`).
   - Configured for SQLite in development (`database/mlops_platform.db`) and PostgreSQL in production via `DATABASE_URL`.
