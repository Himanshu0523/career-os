
from unittest.mock import MagicMock, patch
from uuid import uuid4

from fastapi.testclient import TestClient

from app.core.database import get_db
from app.main import app


client = TestClient(app)


def test_registration_success():
    mock_db = MagicMock()
    mock_user = MagicMock()

    mock_user.id = uuid4()
    mock_user.full_name = "Test User"
    mock_user.email = "test@example.com"
    mock_user.is_active = True
    mock_user.is_email_verified = False

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        with patch(
            "app.services.auth_service.get_user_by_email",
            return_value=None,
        ), patch(
            "app.services.auth_service.hash_password",
            return_value="$argon2id$test-hash",
        ), patch(
            "app.services.auth_service.create_user",
            return_value=mock_user,
        ):
            response = client.post(
                "/api/v1/auth/register",
                json={
                    "full_name": "Test User",
                    "email": "test@example.com",
                    "password": "StrongPassword123!",
                },
            )

        assert response.status_code == 201
        assert response.json()["email"] == "test@example.com"
        assert "password_hash" not in response.json()

    finally:
        app.dependency_overrides.pop(get_db, None)


def test_registration_invalid_email():
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test User",
            "email": "invalid-email",
            "password": "StrongPassword123!",
        },
    )

    assert response.status_code == 422


def test_registration_short_password():
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test User",
            "email": "test@example.com",
            "password": "short",
        },
    )

    assert response.status_code == 422
