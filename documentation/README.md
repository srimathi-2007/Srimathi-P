# StrataML — MLflow Experiment Tracking Platform

StrataML is a full-stack MLOps experiment tracking, model comparison, and MLflow Model Registry platform built with **React + Vite + Tailwind CSS**, **FastAPI + SQLAlchemy**, **MLflow Tracking & Registry**, and **Scikit-learn**.

## Core Capabilities

- **3 Live Machine Learning Pipelines**:
  - **Classification** (`Iris` dataset): Logistic Regression, Random Forest, Decision Tree (`accuracy`, `precision`, `recall`, `f1_score`).
  - **Regression** (`California Housing` dataset): Linear Regression, Random Forest Regressor (`mae`, `mse`, `rmse`, `r2_score`).
  - **Clustering** (`Customer Segments`): K-Means (`silhouette_score`, `calinski_harabasz`, `inertia`).
- **MLflow Tracking Server & Model Registry**: Every training run records parameters, metrics, tags, Joblib model binaries, and MLflow `sklearn` models, and supports promoting models across `None`, `Staging`, `Production`, and `Archived`.
- **10+ Interactive Dashboards**: Main Overview, Experiments, Create Experiment, Experiment & Run Details, Model Comparison, Model Registry, Model Details, Analytics, Dataset Management (CSV upload & missing value profiling), Artifact Management, Monitoring, Reports (CSV & PDF exports), Settings, and Profile.

## Folder Structure

- `frontend/` — React SPA, Tailwind v4 theme, Recharts visualizations, Axios services, and 16 routed pages.
- `backend/` — FastAPI REST APIs, SQLAlchemy ORM models, Pydantic v2 schemas, MLflow integration services, and pytest suite.
- `ml_models/` — Preprocessing utilities, classification/regression/clustering experiments, evaluators, and saved Joblib models.
- `mlflow/` — MLflow tracking server configuration, `mlruns/`, `artifacts/`, and `docker-compose.yml`.
- `database/` — SQLite schema migrations (`001_initial.sql`) and `init_db.py` seed script (PostgreSQL-ready via `DATABASE_URL`).
- `documentation/` — Architecture, API specification, installation guide, and user manual.
