from unittest.mock import MagicMock, patch
from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app
from app.core.database import get_db
from app.core.dependencies import get_current_user


def test_me_requires_authentication():
    response = TestClient(app).get("/api/v1/auth/me")

    assert response.status_code == 401


def test_me_returns_authenticated_user():
    user = MagicMock()
    user.id = uuid4()
    user.full_name = "CareerOS Test User"
    user.email = "test@example.com"
    user.is_active = True
    user.is_email_verified = False

    app.dependency_overrides[get_current_user] = lambda: user

    try:
        response = TestClient(app).get("/api/v1/auth/me")

        assert response.status_code == 200
        assert response.json()["email"] == "test@example.com"
        assert "password_hash" not in response.json()
    finally:
        app.dependency_overrides.clear()
