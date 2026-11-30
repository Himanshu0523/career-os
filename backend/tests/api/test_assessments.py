
import uuid
from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException

from app.services.assessment_service import submit_assessment
from app.models.assessment import AssessmentQuestion
from app.models.assessment_attempt import AssessmentAttempt


def test_submit_assessment_calculates_score():
    user_id = uuid.uuid4()
    attempt_id = uuid.uuid4()
    assessment_id = uuid.uuid4()

    question1 = MagicMock(spec=AssessmentQuestion)
    question1.id = uuid.uuid4()
    question1.assessment_id = assessment_id
    question1.correct_option = "A"
    question1.marks = 2
    question1.explanation = "A is correct."

    question2 = MagicMock(spec=AssessmentQuestion)
    question2.id = uuid.uuid4()
    question2.assessment_id = assessment_id
    question2.correct_option = "B"
    question2.marks = 3
    question2.explanation = "B is correct."

    attempt = MagicMock(spec=AssessmentAttempt)
    attempt.id = attempt_id
    attempt.user_id = user_id
    attempt.assessment_id = assessment_id
    attempt.status = "in_progress"

    db = MagicMock()

    def scalar_side_effect(statement):
        return attempt

    def scalars_side_effect(statement):
        result = MagicMock()
        result.all.return_value = [question1, question2]
        return result

    db.scalar.side_effect = scalar_side_effect
    db.scalars.side_effect = scalars_side_effect

    answers = [
        MagicMock(question_id=question1.id, selected_option="A"),
        MagicMock(question_id=question2.id, selected_option="C"),
    ]

    result = submit_assessment(db, user_id, attempt_id, answers)

    assert result["score"] == 2
    assert result["total_marks"] == 5
    assert result["percentage"] == 40
    assert result["correct_answers"] == 1
    assert result["total_questions"] == 2
    db.commit.assert_called_once()


def test_submit_assessment_rejects_duplicate_submission():
    db = MagicMock()

    attempt = MagicMock()
    attempt.id = uuid.uuid4()
    attempt.user_id = uuid.uuid4()
    attempt.assessment_id = uuid.uuid4()
    attempt.status = "submitted"

    db.scalar.return_value = attempt

    with pytest.raises(HTTPException) as error:
        submit_assessment(
            db,
            attempt.user_id,
            attempt.id,
            [],
        )

    assert error.value.status_code == 409


def test_submit_assessment_rejects_missing_attempt():
    db = MagicMock()
    db.scalar.return_value = None

    with pytest.raises(HTTPException) as error:
        submit_assessment(
            db,
            uuid.uuid4(),
            uuid.uuid4(),
            [],
        )

    assert error.value.status_code == 404

