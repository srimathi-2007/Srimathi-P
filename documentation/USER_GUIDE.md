# StrataML User Guide

## 1. Exploring the Overview Dashboard
Open `/` to inspect total experiments, tracked runs, registered models, peak classification accuracy, performance charts, and recent activity.

## 2. Creating & Running ML Experiments
1. Navigate to **Experiments** (`/experiments`) and click **Create Experiment** (`/experiments/new`).
2. Enter an experiment name, select **Classification**, **Regression**, or **Clustering**, and submit.
3. On the **Experiment Details** page, configure hyperparameters (`n_estimators`, `max_depth`, `C`, `n_clusters`, `test_size`) and click **Execute Run**.
4. Select any run row to inspect its parameters, metrics, attached artifacts, and training execution logs.

## 3. Comparing Runs & Identifying Best Models
Open **Model Comparison** (`/compare`), choose a task type, select 2 or more runs, and click **Compare**. StrataML highlights the top-scoring run and flags differing hyperparameters.

## 4. Registering & Promoting Models
From **Run Details** or **Model Registry** (`/registry`), click **Register Model**, select a run, assign a name and initial stage (`Staging` or `Production`), and manage versions in **Model Details** (`/models/:name`).

## 5. Uploading Datasets, Downloading Artifacts & Exporting Reports
- Use **Datasets** (`/datasets`) to upload CSV files, review missing value counts per column, and preview rows.
- Use **Artifacts** (`/artifacts`) to download `.joblib` model binaries and evaluation JSONs.
- Use **Reports** (`/reports`) to export CSV or PDF benchmark summaries.
