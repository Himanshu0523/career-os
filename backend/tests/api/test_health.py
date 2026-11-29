
from unittest.mock import MagicMock

from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app.core.database import get_db
from app.main import app


client = TestClient(app)


def test_liveness_check():
    response = client.get("/api/v1/health/live")

    assert response.status_code == 200
    assert response.json()["status"] == "alive"


def test_database_health():
    mock_db = MagicMock()
    mock_db.execute.return_value = None

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        response = client.get("/api/v1/health/database")

        assert response.status_code == 200
        assert response.json()["database"] == "connected"

    finally:
        app.dependency_overrides.clear()


def test_database_health_failure():
    mock_db = MagicMock()
    mock_db.execute.side_effect = SQLAlchemyError("Database unavailable")

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        response = client.get("/api/v1/health/database")

        assert response.status_code == 503
        assert response.json()["detail"]["database"] == "disconnected"

    finally:
        app.dependency_overrides.clear()


def test_readiness_check():
    mock_db = MagicMock()
    mock_db.execute.return_value = None

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        response = client.get("/api/v1/health/ready")

        assert response.status_code == 200
        assert response.json()["status"] == "ready"

    finally:
        app.dependency_overrides.clear()
