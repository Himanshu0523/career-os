
import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.repositories import skill_gap_repository
from app.schemas.skill_gap import SavedSkillGapReportResponse

router = APIRouter(
    prefix="/skill-gaps",
    tags=["Skill Gap Reports"],
)


@router.get(
    "/reports",
    response_model=list[SavedSkillGapReportResponse],
)
def list_skill_gap_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return skill_gap_repository.get_user_reports(
        db,
        current_user.id,
    )


@router.get(
    "/reports/{report_id}",
    response_model=SavedSkillGapReportResponse,
)
def get_skill_gap_report(
    report_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report = skill_gap_repository.get_user_report(
        db,
        current_user.id,
        report_id,
    )

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Skill gap report not found",
        )

    return report
