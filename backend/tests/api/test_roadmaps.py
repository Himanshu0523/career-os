from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from uuid import uuid4

from fastapi.testclient import TestClient

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.main import app


def make_user():
    user = MagicMock()
    user.id = uuid4()
    user.full_name = "Roadmap Tester"
    user.email = "roadmap@example.com"
    user.is_active = True
    user.is_email_verified = False
    return user


def make_roadmap_response(career_id, roadmap_id):
    return SimpleNamespace(
        id=roadmap_id,
        career_id=career_id,
        title="Backend Developer Learning Roadmap",
        description="A personalised 8-week learning plan.",
        duration_weeks=8,
        weekly_hours=12,
        status="active",
        created_at=datetime.now(timezone.utc),
        phases=[],
    )


def test_roadmaps_routes_are_registered_and_regenerate_works():
    user = make_user()
    roadmap_id = uuid4()
    career_id = uuid4()
    mock_db = MagicMock()
    regenerated = make_roadmap_response(career_id, roadmap_id)

    app.dependency_overrides[get_current_user] = lambda: user
    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        with patch(
            "app.api.v1.endpoints.roadmaps.get_user_roadmaps",
            return_value=[regenerated],
        ), patch(
            "app.api.v1.endpoints.roadmaps.regenerate_roadmap",
            return_value=regenerated,
        ) as mock_regen:
            client = TestClient(app)

            list_res = client.get("/api/v1/roadmaps")
            assert list_res.status_code == 200
            assert len(list_res.json()) == 1

            regen_res = client.put(
                f"/api/v1/roadmaps/{roadmap_id}/regenerate",
                json={"duration_weeks": 8, "weekly_hours": 12},
            )
            assert regen_res.status_code == 200
            assert regen_res.json()["duration_weeks"] == 8
            mock_regen.assert_called_once_with(
                db=mock_db,
                user_id=user.id,
                roadmap_id=roadmap_id,
                duration_weeks=8,
                weekly_hours=12,
            )
    finally:
        app.dependency_overrides.clear()

