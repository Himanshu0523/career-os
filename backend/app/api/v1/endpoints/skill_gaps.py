
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.skill_gap import (
    SkillGapGenerateRequest,
    SkillGapReportResponse,
)
from app.services.skill_gap_service import calculate_skill_gap
from app.services.skill_gap_service import (
    calculate_skill_gap,
    save_skill_gap_report,
)




router = APIRouter(prefix="/skill-gaps", tags=["AI Skill Gap Analysis"])


@router.post("/analyze", response_model=SkillGapReportResponse)
def analyze_skill_gap(
    payload: SkillGapGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return calculate_skill_gap(
        db=db,
        user_id=current_user.id,
        career_id=payload.career_id,
    )





@router.post("/analyze", response_model=SkillGapReportResponse)
def analyze_skill_gap(
    payload: SkillGapGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    analysis = calculate_skill_gap(
        db=db,
        user_id=current_user.id,
        career_id=payload.career_id,
    )

    save_skill_gap_report(
        db=db,
        user_id=current_user.id,
        analysis=analysis,
    )

    return analysis