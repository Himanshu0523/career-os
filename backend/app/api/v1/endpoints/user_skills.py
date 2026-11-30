
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.user_skill import UserSkill
from app.models.skill import Skill

router = APIRouter(prefix="/my-skills", tags=["Student Skills"])


@router.get("")
def get_my_skills(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = db.execute(
        select(UserSkill, Skill)
        .join(Skill, Skill.id == UserSkill.skill_id)
        .where(UserSkill.user_id == current_user.id)
        .order_by(Skill.name)
    ).all()

    return [
        {
            "skill_id": skill.id,
            "skill_name": skill.name,
            "skill_type": skill.skill_type,
            "proficiency_level": user_skill.proficiency_level,
            "assessment_score": user_skill.assessment_score,
            "last_assessed_at": user_skill.last_assessed_at,
        }
        for user_skill, skill in rows
    ]
