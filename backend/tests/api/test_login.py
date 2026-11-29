
from unittest.mock import MagicMock, patch
from uuid import uuid4

from fastapi.testclient import TestClient

from app.core.database import get_db
from app.main import app


client = TestClient(app)


def make_user(
    password_hash="$argon2id$test-hash",
    is_active=True,
):
    user = MagicMock()
    user.id = uuid4()
    user.full_name = "Test User"
    user.email = "test@example.com"
    user.password_hash = password_hash
    user.is_active = is_active
    user.is_email_verified = False
    return user


def test_login_success():
    mock_db = MagicMock()
    user = make_user()

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        with patch(
            "app.services.auth_service.get_user_by_email",
            return_value=user,
        ), patch(
            "app.services.auth_service.verify_password",
            return_value=True,
        ):
            response = client.post(
                "/api/v1/auth/login",
                json={
                    "email": "test@example.com",
                    "password": "StrongPassword123!",
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert "careeros_refresh" in response.cookies

    finally:
        app.dependency_overrides.pop(get_db, None)


def test_login_wrong_password():
    mock_db = MagicMock()
    user = make_user()

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        with patch(
            "app.services.auth_service.get_user_by_email",
            return_value=user,
        ), patch(
            "app.services.auth_service.verify_password",
            return_value=False,
        ):
            response = client.post(
                "/api/v1/auth/login",
                json={
                    "email": "test@example.com",
                    "password": "WrongPassword123!",
                },
            )

        assert response.status_code == 401

    finally:
        app.dependency_overrides.pop(get_db, None)


def test_login_unknown_email():
    mock_db = MagicMock()

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        with patch(
            "app.services.auth_service.get_user_by_email",
            return_value=None,
        ):
            response = client.post(
                "/api/v1/auth/login",
                json={
                    "email": "unknown@example.com",
                    "password": "StrongPassword123!",
                },
            )

        assert response.status_code == 401

    finally:
        app.dependency_overrides.pop(get_db, None)


def test_login_inactive_user():
    mock_db = MagicMock()
    user = make_user(is_active=False)

    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        with patch(
            "app.services.auth_service.get_user_by_email",
            return_value=user,
        ), patch(
            "app.services.auth_service.verify_password",
            return_value=True,
        ):
            response = client.post(
                "/api/v1/auth/login",
                json={
                    "email": "test@example.com",
                    "password": "StrongPassword123!",
                },
            )

        assert response.status_code == 403

    finally:
        app.dependency_overrides.pop(get_db, None)
