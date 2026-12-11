import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.career import Career
from app.models.skill_gap_report import SkillGapItem, SkillGapReport
from app.models.user import User
from app.schemas.interview import (
    AnswerEvaluation,
    InterviewEvaluateRequest,
    InterviewGapResponse,
    InterviewQuestion,
    InterviewQuestionRequest,
)
from app.services.interview_ai import (
    evaluate_interview_answer,
    generate_interview_question,
)

router = APIRouter(prefix="/interviews", tags=["Mock Interviews"])


def _latest_gap(
    db: Session,
    user_id: uuid.UUID,
) -> tuple[SkillGapReport | None, SkillGapItem | None]:
    report = (
        db.query(SkillGapReport)
        .filter(SkillGapReport.user_id == user_id)
        .order_by(desc(SkillGapReport.created_at))
        .first()
    )
    if report is None:
        return None, None

    gap = next(
        (
            item
            for item in report.items
            if item.is_required and item.gap_score > 0
        ),
        None,
    )
    if gap is None:
        gap = next((item for item in report.items if item.gap_score > 0), None)

    return report, gap


def _career_title(db: Session, career_id: uuid.UUID | None) -> str | None:
    if career_id is None:
        return None
    career = db.get(Career, career_id)
    return career.title if career else None


@router.get("/gap", response_model=InterviewGapResponse)
def get_interview_gap(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report, gap = _latest_gap(db, current_user.id)
    career_title = _career_title(db, report.career_id) if report else None

    if report is None or gap is None:
        return InterviewGapResponse(
            has_gap=False,
            career_id=report.career_id if report else None,
            career_title=career_title,
            readiness_percentage=(
                float(report.readiness_percentage) if report else None
            ),
        )

    return InterviewGapResponse(
        has_gap=True,
        career_id=report.career_id,
        career_title=career_title,
        readiness_percentage=float(report.readiness_percentage),
        skill_name=gap.skill_name,
        gap_score=gap.gap_score,
        priority=gap.priority,
        recommendation=gap.recommendation,
        report_id=report.id,
    )


@router.post("/question", response_model=InterviewQuestion)
def create_interview_question(
    payload: InterviewQuestionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report, gap = _latest_gap(db, current_user.id)
    if gap is None:
        raise HTTPException(
            status_code=404,
            detail="Complete a skill gap analysis before starting a mock interview.",
        )

    if gap.skill_name.strip().lower() != payload.focus_skill.strip().lower():
        raise HTTPException(
            status_code=400,
            detail="Focus skill must be the top gap in your latest report.",
        )

    return generate_interview_question(
        target_role=payload.target_role,
        focus_skill=gap.skill_name,
        difficulty=payload.difficulty,
    )


@router.post("/evaluate", response_model=AnswerEvaluation)
def submit_interview_answer(
    payload: InterviewEvaluateRequest,
    current_user: User = Depends(get_current_user),
):
    if len(payload.answer.strip()) < 15:
        raise HTTPException(
            status_code=400,
            detail="Answer is too short to evaluate. Write at least 15 characters.",
        )

    return evaluate_interview_answer(payload.question, payload.answer)