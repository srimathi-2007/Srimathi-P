import sys
from pathlib import Path

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.app.main import app


def test_experiment_lifecycle_and_ml_training():
    with TestClient(app) as client:
        exp_name = "Pytest Iris Verification"
        res = client.post(
            "/api/experiments",
            json={
                "name": exp_name,
                "description": "Automated pytest experiment validation",
                "problem_type": "classification",
                "tags": {"suite": "pytest"},
            },
        )
        if res.status_code == 409:
            exps = client.get("/api/experiments", params={"search": exp_name}).json()["items"]
            exp_id = exps[0]["id"]
        else:
            assert res.status_code == 201
            exp_id = res.json()["id"]

        clf = client.post(
            "/api/ml/train/classification",
            json={"experiment_id": exp_id, "algorithm": "decision_tree", "max_depth": 4},
        )
        assert clf.status_code == 200
        clf_data = clf.json()
        assert clf_data["metrics"]["accuracy"] > 0.7
        assert clf_data["run_id"]

        reg = client.post(
            "/api/ml/train/regression",
            json={"algorithm": "linear_regression"},
        )
        assert reg.status_code == 200
        assert "r2_score" in reg.json()["metrics"]

        clu = client.post(
            "/api/ml/train/clustering",
            json={"n_clusters": 3, "n_samples": 300},
        )
        assert clu.status_code == 200
        assert "silhouette_score" in clu.json()["metrics"]

        cmp_res = client.post(
            "/api/runs/compare",
            json={"run_ids": [clf_data["run_id"], reg.json()["run_id"]]},
        )
        assert cmp_res.status_code == 200
        assert len(cmp_res.json()["runs"]) == 2
