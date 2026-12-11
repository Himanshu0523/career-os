import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.skill import Skill
from app.models.system_design import SystemDesignPrompt, SystemDesignSubmission
from app.models.user import User
from app.models.user_skill import UserSkill
from app.services.system_design_grader import grade_system_design


router = APIRouter(prefix="/system-design", tags=["System Design"])


class SubmitSystemDesignRequest(BaseModel):
    mermaid_diagram: str = Field(min_length=25, max_length=4000)
    architecture_notes: str = Field(min_length=50, max_length=5000)


@router.get("")
def list_system_design_prompts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(SystemDesignPrompt)
        .filter(SystemDesignPrompt.is_active.is_(True))
        .order_by(SystemDesignPrompt.title)
        .all()
    )
    return [
        {
            "id": prompt.id,
            "title": prompt.title,
            "skill_name": prompt.skill_name,
            "difficulty": prompt.difficulty,
            "scale_targets": prompt.scale_targets,
            "must_cover_components": prompt.must_cover_components,
        }
        for prompt in rows
    ]


@router.get("/{prompt_id}")
def get_system_design_prompt(
    prompt_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt = (
        db.query(SystemDesignPrompt)
        .filter(
            SystemDesignPrompt.id == prompt_id,
            SystemDesignPrompt.is_active.is_(True),
        )
        .first()
    )
    if not prompt:
        raise HTTPException(status_code=404, detail="System design prompt not found")

    return {
        "id": prompt.id,
        "title": prompt.title,
        "skill_name": prompt.skill_name,
        "difficulty": prompt.difficulty,
        "scale_targets": prompt.scale_targets,
        "requirements": prompt.requirements,
        "must_cover_components": prompt.must_cover_components,
    }


@router.post("/{prompt_id}/submit")
async def submit_system_design(
    prompt_id: uuid.UUID,
    payload: SubmitSystemDesignRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt = (
        db.query(SystemDesignPrompt)
        .filter(
            SystemDesignPrompt.id == prompt_id,
            SystemDesignPrompt.is_active.is_(True),
        )
        .first()
    )
    if not prompt:
        raise HTTPException(status_code=404, detail="System design prompt not found")

    graded = await grade_system_design(
        title=prompt.title,
        scale_targets=prompt.scale_targets,
        must_cover_components=prompt.must_cover_components,
        reference_architecture=prompt.reference_architecture,
        mermaid_diagram=payload.mermaid_diagram,
        architecture_notes=payload.architecture_notes,
    )

    submission = SystemDesignSubmission(
        user_id=current_user.id,
        prompt_id=prompt.id,
        mermaid_diagram=payload.mermaid_diagram,
        architecture_notes=payload.architecture_notes,
        rubric_scores=graded["rubric_scores"],
        overall_score=graded["overall_score"],
        passed=graded["passed"],
        ai_feedback=graded["ai_feedback"],
    )
    db.add(submission)

    tier_upgraded = False
    if graded["passed"]:
        row = db.execute(
            select(UserSkill, Skill)
            .join(Skill, Skill.id == UserSkill.skill_id)
            .where(
                UserSkill.user_id == current_user.id,
                Skill.name.ilike(prompt.skill_name),
            )
        ).first()
        if row:
            user_skill = row[0]
            current_score = float(user_skill.assessment_score or 0)
            user_skill.assessment_score = max(current_score, float(graded["overall_score"]))
            if graded["overall_score"] >= 75:
                user_skill.proficiency_level = "advanced"
            user_skill.last_assessed_at = datetime.now(timezone.utc)
            tier_upgraded = True

    db.commit()
    db.refresh(submission)

    return {
        "submission_id": submission.id,
        "tier_upgraded": tier_upgraded,
        "reference_architecture": prompt.reference_architecture,
        **graded,
    }