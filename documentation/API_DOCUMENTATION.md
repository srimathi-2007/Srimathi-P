# StrataML REST API Documentation

All endpoints are served under `/api` via the unified gateway on port `3000` (forwarded to FastAPI on port `8001`).

## Health & Monitoring
- `GET /api/health` — API health check.
- `GET /api/monitoring/status` — Run status counts (`running`, `completed`, `failed`), database engine, and live MLflow tracking server reachability.
- `GET /api/monitoring/logs?level=&limit=` — Audit event logs.

## Authentication & Profile
- `GET /api/auth/status` — Checks whether user accounts exist.
- `POST /api/auth/register` — Creates a new engineer profile and returns a JWT token.
- `POST /api/auth/login` — Authenticates credentials and returns a JWT token.
- `GET /api/auth/profile` / `PUT /api/auth/profile` — Reads or updates the signed-in engineer's profile.

## Dashboard & Experiments
- `GET /api/dashboard/stats` — Summary KPIs, performance chart series, weekly run activity, and recent experiments.
- `GET /api/dashboard/recent-activity?limit=15` — Recent activity items.
- `GET /api/experiments?search=&problem_type=&status=` — Lists experiments.
- `POST /api/experiments` — Creates an experiment in SQLite and MLflow.
- `GET /api/experiments/{id}` — Fetches experiment details and associated runs.
- `DELETE /api/experiments/{id}` — Removes an experiment and cascades its runs.

## Runs & ML Training
- `GET /api/runs?experiment_id=&task_type=&search=` — Lists runs.
- `GET /api/runs/{run_id}` — Detailed run metrics, parameters, tags, artifacts, and training logs.
- `POST /api/runs/compare` — Side-by-side comparison of 2–12 `run_ids` with parameter diff detection and best candidate identification.
- `POST /api/ml/train/classification` — Runs Logistic Regression, Random Forest, or Decision Tree on Iris.
- `POST /api/ml/train/regression` — Runs Linear Regression or Random Forest Regressor on California Housing.
- `POST /api/ml/train/clustering` — Runs K-Means clustering on Customer Segments.

## Model Registry, Datasets, Artifacts, Analytics & Reports
- `GET /api/models` / `GET /api/models/{name}` — Lists or inspects registered models and versions.
- `POST /api/models/register` — Registers a run's model artifact in the MLflow Model Registry.
- `PATCH /api/models/{name}/versions/{version}/stage` — Transitions model version stage (`None`, `Staging`, `Production`, `Archived`).
- `GET /api/analytics/metrics` / `GET /api/analytics/performance` — Trends and estimator score distributions.
- `GET /api/datasets` / `POST /api/datasets/upload` — Lists datasets or uploads & profiles a CSV file.
- `GET /api/artifacts` / `GET /api/artifacts/{id}/download` — Lists and downloads stored artifacts.
- `GET /api/reports/experiments` / `GET /api/reports/export?format=csv|pdf` — Generates JSON, CSV, or PDF experiment reports.
