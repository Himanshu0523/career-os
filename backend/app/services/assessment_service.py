import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.assessment import Assessment, AssessmentQuestion
from app.models.assessment_attempt import AssessmentAttempt, AssessmentAnswer
from app.models.user_skill import UserSkill


def list_assessments(db: Session, skill_id=None, difficulty=None):
    statement = select(Assessment).where(Assessment.is_active.is_(True))

    if skill_id:
        statement = statement.where(Assessment.skill_id == skill_id)

    if difficulty:
        statement = statement.where(Assessment.difficulty == difficulty)

    return list(db.scalars(statement.order_by(Assessment.title)).all())


def update_student_skill(
    db: Session,
    user_id: uuid.UUID,
    skill_id: uuid.UUID,
    attempt_id: uuid.UUID,
    percentage: Decimal,
):
    """
    Update the student's skill proficiency using assessment evidence.
    """

    if percentage < 40:
        proficiency = "beginner"
    elif percentage < 80:
        proficiency = "intermediate"
    else:
        proficiency = "advanced"

    user_skill = db.scalar(
        select(UserSkill).where(
            UserSkill.user_id == user_id,
            UserSkill.skill_id == skill_id,
        )
    )

    if user_skill is None:
        user_skill = UserSkill(
            user_id=user_id,
            skill_id=skill_id,
        )
        db.add(user_skill)

    user_skill.proficiency_level = proficiency
    user_skill.assessment_score = percentage
    user_skill.last_assessment_attempt_id = attempt_id
    user_skill.last_assessed_at = datetime.now(timezone.utc)

    return user_skill


def start_assessment(db: Session, user_id: uuid.UUID, assessment_id: uuid.UUID):
    assessment = db.scalar(
        select(Assessment).where(
            Assessment.id == assessment_id,
            Assessment.is_active.is_(True),
        )
    )

    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    questions = list(
        db.scalars(
            select(AssessmentQuestion)
            .where(AssessmentQuestion.assessment_id == assessment_id)
            .order_by(AssessmentQuestion.id)
        ).all()
    )

    if not questions:
        raise HTTPException(status_code=400, detail="Assessment has no questions")

    # Capture one UTC timestamp for a consistent start and deadline.
    started_at = datetime.now(timezone.utc)
    expires_at = started_at + timedelta(
        minutes=assessment.duration_minutes
    )

    attempt = AssessmentAttempt(
        user_id=user_id,
        assessment_id=assessment_id,
        started_at=started_at,
        expires_at=expires_at,
    )

    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return attempt, assessment, questions


def save_assessment_answer(
    db: Session,
    user_id: uuid.UUID,
    attempt_id: uuid.UUID,
    question_id: uuid.UUID,
    selected_option: str,
):
    attempt = db.scalar(
        select(AssessmentAttempt)
        .where(
            AssessmentAttempt.id == attempt_id,
            AssessmentAttempt.user_id == user_id,
        )
        .with_for_update()
    )

    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")

    if attempt.status != "in_progress":
        raise HTTPException(status_code=409, detail="Assessment already submitted")

    now = datetime.now(timezone.utc)
    if now >= attempt.expires_at:
        raise HTTPException(status_code=410, detail="Assessment time has expired")

    question = db.scalar(
        select(AssessmentQuestion).where(
            AssessmentQuestion.id == question_id,
            AssessmentQuestion.assessment_id == attempt.assessment_id,
        )
    )

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question does not belong to this assessment",
        )

    saved_answer = db.scalar(
        select(AssessmentAnswer).where(
            AssessmentAnswer.attempt_id == attempt_id,
            AssessmentAnswer.question_id == question_id,
        )
    )

    is_correct = selected_option == question.correct_option
    marks_awarded = question.marks if is_correct else 0

    if saved_answer:
        saved_answer.selected_option = selected_option
        saved_answer.is_correct = is_correct
        saved_answer.marks_awarded = marks_awarded
    else:
        saved_answer = AssessmentAnswer(
            attempt_id=attempt_id,
            question_id=question_id,
            selected_option=selected_option,
            is_correct=is_correct,
            marks_awarded=marks_awarded,
        )
        db.add(saved_answer)

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(saved_answer)

    return {
        "message": "Answer saved",
        "question_id": saved_answer.question_id,
        "selected_option": saved_answer.selected_option,
    }


def submit_assessment(
    db: Session,
    user_id: uuid.UUID,
    attempt_id: uuid.UUID,
    submitted_answers: list,
):
    attempt = db.scalar(
        select(AssessmentAttempt)
        .where(
            AssessmentAttempt.id == attempt_id,
            AssessmentAttempt.user_id == user_id,
        )
        .with_for_update()
    )

    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")

    if attempt.status != "in_progress":
        raise HTTPException(status_code=409, detail="Assessment already submitted")

    now = datetime.now(timezone.utc)

    # Load all questions and previously saved answers.
    questions = list(
        db.scalars(
            select(AssessmentQuestion).where(
                AssessmentQuestion.assessment_id == attempt.assessment_id
            )
        ).all()
    )

    saved_answers = list(
        db.scalars(
            select(AssessmentAnswer).where(
                AssessmentAnswer.attempt_id == attempt_id
            )
        ).all()
    )

    answer_map = {
        answer.question_id: answer
        for answer in saved_answers
    }

    score = 0
    total_marks = 0
    result_answers = []

    for question in questions:
        saved_answer = answer_map.get(question.id)

        selected = (
            saved_answer.selected_option
            if saved_answer
            else None
        )

        correct = selected is not None and selected == question.correct_option
        awarded = question.marks if correct else 0

        score += awarded
        total_marks += question.marks

        result_answers.append({
            "question_id": question.id,
            "selected_option": selected,
            "correct_option": question.correct_option,
            "is_correct": correct,
            "marks_awarded": awarded,
            "explanation": question.explanation,
        })

    percentage = (
        (Decimal(score) * Decimal(100) / Decimal(total_marks))
        .quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        if total_marks else Decimal("0.00")
    )

    attempt.score = score
    attempt.total_marks = total_marks
    attempt.percentage = percentage
    attempt.status = "submitted"
    attempt.submitted_at = now

    # Update skill proficiency using this assessment's evidence.
    assessment = db.get(Assessment, attempt.assessment_id)

    if assessment is None:
        db.rollback()
        raise HTTPException(
            status_code=404,
            detail="Associated assessment not found",
        )

    update_student_skill(
        db=db,
        user_id=user_id,
        skill_id=assessment.skill_id,
        attempt_id=attempt.id,
        percentage=percentage,
    )

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(attempt)

    return {
        "attempt_id": attempt.id,
        "score": score,
        "total_marks": total_marks,
        "percentage": percentage,
        "correct_answers": sum(a["is_correct"] for a in result_answers),
        "total_questions": len(questions),
        "submitted_at": attempt.submitted_at,
        "integrity_score": attempt.integrity_score,
        "integrity_flag": attempt.integrity_flag,
        "answers": result_answers,
    }

def get_assessment_history(db: Session, user_id: uuid.UUID):
    rows = db.execute(
        select(AssessmentAttempt, Assessment.title)
        .join(Assessment, Assessment.id == AssessmentAttempt.assessment_id)
        .where(AssessmentAttempt.user_id == user_id)
        .order_by(AssessmentAttempt.started_at.desc())
    ).all()

    return [
        {
            "attempt_id": attempt.id,
            "assessment_id": attempt.assessment_id,
            "assessment_title": title,
            "score": attempt.score,
            "total_marks": attempt.total_marks,
            "percentage": attempt.percentage,
            "status": attempt.status,
            "submitted_at": attempt.submitted_at,
            "integrity_score": attempt.integrity_score,
            "integrity_flag": attempt.integrity_flag,
        }
        for attempt, title in rows
    ]
