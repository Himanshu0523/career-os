import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.assessment import (
    AssessmentResponse,
    AssessmentStartResponse,
    QuestionPublicResponse,
    SaveAnswerRequest,
    SaveAnswerResponse,
    AssessmentSubmission,
    AssessmentResult,
    AssessmentHistoryItem,
)
from app.services import assessment_service

router = APIRouter(prefix="/assessments", tags=["Skill Assessment"])


@router.get("", response_model=list[AssessmentResponse])
def list_assessments(
    skill_id: uuid.UUID | None = None,
    difficulty: str | None = Query(
        default=None,
        pattern="^(beginner|intermediate|advanced)$",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return assessment_service.list_assessments(db, skill_id, difficulty)


@router.post("/{assessment_id}/start", response_model=AssessmentStartResponse)
def start_assessment(
    assessment_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempt, assessment, questions = assessment_service.start_assessment(
        db, current_user.id, assessment_id
    )

    return {
        "attempt_id": attempt.id,
        "expires_at": attempt.expires_at,
        "assessment": assessment,
        "questions": [
            QuestionPublicResponse(
                id=q.id,
                question_text=q.question_text,
                option_a=q.option_a,
                option_b=q.option_b,
                option_c=q.option_c,
                option_d=q.option_d,
                marks=q.marks,
            )
            for q in questions
        ],
    }


@router.put(
    "/attempts/{attempt_id}/answers",
    response_model=SaveAnswerResponse,
)
def save_assessment_answer(
    attempt_id: uuid.UUID,
    payload: SaveAnswerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return assessment_service.save_assessment_answer(
        db=db,
        user_id=current_user.id,
        attempt_id=attempt_id,
        question_id=payload.question_id,
        selected_option=payload.selected_option,
    )


@router.post("/attempts/{attempt_id}/submit", response_model=AssessmentResult)
def submit_assessment(
    attempt_id: uuid.UUID,
    payload: AssessmentSubmission,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return assessment_service.submit_assessment(
        db,
        current_user.id,
        attempt_id,
        payload.answers,
    )


@router.get("/history", response_model=list[AssessmentHistoryItem])
def assessment_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return assessment_service.get_assessment_history(db, current_user.id)