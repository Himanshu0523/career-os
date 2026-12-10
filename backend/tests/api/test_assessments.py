import uuid
from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock, patch

import pytest
from fastapi import HTTPException

from app.services.assessment_service import (
    save_assessment_answer,
    submit_assessment,
)
from app.models.assessment import Assessment, AssessmentQuestion
from app.models.assessment_attempt import AssessmentAttempt, AssessmentAnswer


def test_submit_assessment_calculates_score():
    user_id = uuid.uuid4()
    attempt_id = uuid.uuid4()
    assessment_id = uuid.uuid4()
    skill_id = uuid.uuid4()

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
    attempt.expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)

    saved_answer1 = MagicMock(spec=AssessmentAnswer)
    saved_answer1.question_id = question1.id
    saved_answer1.selected_option = "A"

    saved_answer2 = MagicMock(spec=AssessmentAnswer)
    saved_answer2.question_id = question2.id
    saved_answer2.selected_option = "C"

    questions_result = MagicMock()
    questions_result.all.return_value = [question1, question2]

    saved_answers_result = MagicMock()
    saved_answers_result.all.return_value = [saved_answer1, saved_answer2]

    assessment = MagicMock(spec=Assessment)
    assessment.id = assessment_id
    assessment.skill_id = skill_id

    db = MagicMock()
    db.scalar.return_value = attempt
    db.scalars.side_effect = [questions_result, saved_answers_result]
    db.get.return_value = assessment

    with patch("app.services.assessment_service.update_student_skill") as mock_update_skill:
        result = submit_assessment(db, user_id, attempt_id, [])

    assert result["score"] == 2
    assert result["total_marks"] == 5
    assert result["percentage"] == 40
    assert result["correct_answers"] == 1
    assert result["total_questions"] == 2
    assert result["answers"][0]["selected_option"] == "A"
    assert result["answers"][0]["is_correct"] is True
    assert result["answers"][1]["selected_option"] == "C"
    assert result["answers"][1]["is_correct"] is False
    mock_update_skill.assert_called_once()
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


def test_submit_assessment_at_expiry_marks_unanswered_incorrect():
    user_id = uuid.uuid4()
    attempt_id = uuid.uuid4()
    assessment_id = uuid.uuid4()

    question = MagicMock(spec=AssessmentQuestion)
    question.id = uuid.uuid4()
    question.assessment_id = assessment_id
    question.correct_option = "A"
    question.marks = 2
    question.explanation = "A is correct."

    attempt = MagicMock(spec=AssessmentAttempt)
    attempt.id = attempt_id
    attempt.user_id = user_id
    attempt.assessment_id = assessment_id
    attempt.status = "in_progress"
    attempt.expires_at = datetime.now(timezone.utc) - timedelta(seconds=5)

    questions_result = MagicMock()
    questions_result.all.return_value = [question]

    answers_result = MagicMock()
    answers_result.all.return_value = []

    assessment = MagicMock(spec=Assessment)
    assessment.skill_id = uuid.uuid4()

    db = MagicMock()
    db.scalar.return_value = attempt
    db.scalars.side_effect = [questions_result, answers_result]
    db.get.return_value = assessment

    with patch("app.services.assessment_service.update_student_skill") as update_skill:
        result = submit_assessment(
            db=db,
            user_id=user_id,
            attempt_id=attempt_id,
            submitted_answers=[],
        )

    assert result["score"] == 0
    assert result["total_marks"] == 2
    assert result["percentage"] == 0
    assert result["correct_answers"] == 0
    assert result["total_questions"] == 1
    assert result["answers"][0]["selected_option"] is None
    assert result["answers"][0]["is_correct"] is False
    assert attempt.status == "submitted"
    update_skill.assert_called_once()
    db.commit.assert_called_once()


def test_save_answer_rejects_expired_attempt():
    user_id = uuid.uuid4()
    attempt_id = uuid.uuid4()

    attempt = MagicMock(spec=AssessmentAttempt)
    attempt.id = attempt_id
    attempt.user_id = user_id
    attempt.status = "in_progress"
    attempt.expires_at = datetime.now(timezone.utc) - timedelta(seconds=5)

    db = MagicMock()
    db.scalar.return_value = attempt

    with pytest.raises(HTTPException) as error:
        save_assessment_answer(
            db=db,
            user_id=user_id,
            attempt_id=attempt_id,
            question_id=uuid.uuid4(),
            selected_option="A",
        )

    assert error.value.status_code == 410
    db.commit.assert_not_called()


def test_save_answer_rejects_submitted_attempt():
    user_id = uuid.uuid4()
    attempt_id = uuid.uuid4()

    attempt = MagicMock(spec=AssessmentAttempt)
    attempt.id = attempt_id
    attempt.user_id = user_id
    attempt.status = "submitted"

    db = MagicMock()
    db.scalar.return_value = attempt

    with pytest.raises(HTTPException) as error:
        save_assessment_answer(
            db=db,
            user_id=user_id,
            attempt_id=attempt_id,
            question_id=uuid.uuid4(),
            selected_option="A",
        )

    assert error.value.status_code == 409
    db.commit.assert_not_called()
