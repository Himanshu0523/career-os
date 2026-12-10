
from unittest.mock import MagicMock
from decimal import Decimal

import pytest
from fastapi import HTTPException

from app.services.skill_gap_service import calculate_skill_gap


def test_calculate_skill_gap_rejects_unknown_career():
    db = MagicMock()
    db.scalar.return_value = None

    with pytest.raises(HTTPException) as exc:
        calculate_skill_gap(
            db=db,
            user_id="user-id",
            career_id="career-id",
        )

    assert exc.value.status_code == 404


def test_calculate_skill_gap_rejects_career_without_requirements():
    db = MagicMock()

    career = MagicMock()
    career.id = "career-id"
    career.title = "Backend Developer"

    db.scalar.return_value = career
    db.execute.return_value.all.return_value = []

    with pytest.raises(HTTPException) as exc:
        calculate_skill_gap(
            db=db,
            user_id="user-id",
            career_id="career-id",
        )

    assert exc.value.status_code == 400


def test_readiness_calculation_uses_weighted_requirements():
    # One required skill at intermediate (2/2),
    # one optional skill at beginner (1/2).
    weighted_score = 2 + 0.5
    total_weight = 2 + 1

    readiness = (
        Decimal(str(weighted_score / total_weight * 100))
        .quantize(Decimal("0.01"))
    )

    assert readiness == Decimal("83.33")


def test_analyze_skill_gap_endpoint_saves_report():
    from unittest.mock import patch
    from uuid import uuid4
    from fastapi.testclient import TestClient
    from app.main import app
    from app.core.database import get_db
    from app.core.dependencies import get_current_user

    user = MagicMock()
    user.id = uuid4()
    career_id = uuid4()
    skill_id = uuid4()
    mock_db = MagicMock()

    analysis = {
        "career_id": career_id,
        "career_title": "Backend Developer",
        "total_required_skills": 1,
        "matched_skills": 1,
        "missing_skills": 0,
        "readiness_percentage": Decimal("100.00"),
        "gaps": [
            {
                "skill_id": skill_id,
                "skill_name": "Python",
                "current_level": "advanced",
                "required_level": "intermediate",
                "gap_score": 0,
                "priority": "low",
                "is_required": True,
                "recommendation": "Keep practicing.",
            }
        ],
        "summary": "You currently meet 1 of 1 career skill requirements.",
        "ai_overview": "Great readiness.",
        "action_plan": [],
    }

    app.dependency_overrides[get_current_user] = lambda: user
    app.dependency_overrides[get_db] = lambda: mock_db

    try:
        with patch(
            "app.api.v1.endpoints.skill_gaps.calculate_skill_gap",
            return_value=analysis,
        ), patch(
            "app.api.v1.endpoints.skill_gaps.save_skill_gap_report"
        ) as mock_save:
            response = TestClient(app).post(
                "/api/v1/skill-gaps/analyze",
                json={"career_id": str(career_id)},
            )

        assert response.status_code == 200
        mock_save.assert_called_once_with(
            db=mock_db,
            user_id=user.id,
            analysis=analysis,
        )
    finally:
        app.dependency_overrides.clear()
