import sys
from pathlib import Path

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.app.main import app


def test_model_registry_and_reports():
    with TestClient(app) as client:
        runs = client.get("/api/runs").json()["items"]
        assert len(runs) >= 1
        target_run_id = runs[0]["run_id"]

        reg = client.post(
            "/api/models/register",
            json={
                "run_id": target_run_id,
                "model_name": "pytest-registered-model",
                "description": "Pytest registry check",
                "stage": "Staging",
            },
        )
        assert reg.status_code == 201
        assert reg.json()["name"] == "pytest-registered-model"

        model_detail = client.get("/api/models/pytest-registered-model")
        assert model_detail.status_code == 200

        csv_export = client.get("/api/reports/export", params={"format": "csv"})
        assert csv_export.status_code == 200
        assert b"Run ID" in csv_export.content

        pdf_export = client.get("/api/reports/export", params={"format": "pdf"})
        assert pdf_export.status_code == 200
        assert pdf_export.content.startswith(b"%PDF")
