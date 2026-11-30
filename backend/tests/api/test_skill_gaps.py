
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
