import sys
from pathlib import Path

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.app.main import app


def test_health_and_dashboard():
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        stats = client.get("/api/dashboard/stats")
        assert stats.status_code == 200
        body = stats.json()
        assert body["total_experiments"] >= 3
        assert body["total_runs"] >= 3

        monitoring = client.get("/api/monitoring/status")
        assert monitoring.status_code == 200
        assert monitoring.json()["api_status"] == "healthy"


def test_auth_register_login_and_profile():
    with TestClient(app) as client:
        email = "pytest_mlops@strataml.test"
        reg = client.post(
            "/api/auth/register",
            json={
                "full_name": "Pytest Engineer",
                "email": email,
                "password": "TestPassword123!",
            },
        )
        assert reg.status_code in (201, 409)

        login = client.post(
            "/api/auth/login",
            json={"email": email, "password": "TestPassword123!"},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]

        profile = client.get("/api/auth/profile", headers={"Authorization": f"Bearer {token}"})
        assert profile.status_code == 200
        assert profile.json()["email"] == email
