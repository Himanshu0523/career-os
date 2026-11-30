import uuid
from decimal import Decimal, ROUND_HALF_UP

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.career import Career
from app.models.career_skill import CareerSkill
from app.models.skill import Skill
from app.models.skill_gap_report import SkillGapItem, SkillGapReport
from app.models.user_skill import UserSkill
from app.repositories import skill_gap_repository
from app.services.ai_service import generate_skill_gap_explanation


LEVEL_SCORE = {
    "beginner": 1,
    "intermediate": 2,
    "advanced": 3,
}

LEVEL_RECOMMENDATION = {
    "beginner": "Start with foundational concepts and guided exercises.",
    "intermediate": "Practice practical exercises and build small projects.",
    "advanced": "Work on advanced projects and production-level applications.",
}


def calculate_skill_gap(
    db: Session,
    user_id: uuid.UUID,
    career_id: uuid.UUID,
):
    career = db.scalar(
        select(Career).where(
            Career.id == career_id,
            Career.is_active.is_(True),
        )
    )

    if not career:
        raise HTTPException(status_code=404, detail="Career not found")

    required_rows = db.execute(
        select(CareerSkill, Skill)
        .join(Skill, Skill.id == CareerSkill.skill_id)
        .where(CareerSkill.career_id == career_id)
    ).all()

    if not required_rows:
        raise HTTPException(
            status_code=400,
            detail="This career has no configured skill requirements",
        )

    student_rows = db.execute(
        select(UserSkill).where(UserSkill.user_id == user_id)
    ).scalars().all()

    student_skills = {
        item.skill_id: item.proficiency_level
        for item in student_rows
    }

    gaps = []
    matched = 0
    missing = 0
    weighted_score = 0
    total_weight = 0

    for career_skill, skill in required_rows:
        current = student_skills.get(career_skill.skill_id)

        if current is None:
            current = "not_assessed"
            current_score = 0
        else:
            current_score = LEVEL_SCORE[current]

        required = career_skill.proficiency_level
        required_score = LEVEL_SCORE[required]

        gap = max(required_score - current_score, 0)

        if gap == 0:
            matched += 1
        else:
            missing += 1

        weight = 2 if career_skill.is_required else 1

        weighted_score += min(current_score, required_score) / required_score * weight
        total_weight += weight

        if gap == 0:
            priority = "low"
        elif gap == 1:
            priority = "medium"
        else:
            priority = "high"

        if current_score == 0:
            recommendation = (
                "Take a skill assessment and begin learning the fundamentals."
            )
        elif gap == 2:
            recommendation = LEVEL_RECOMMENDATION["beginner"]
        elif gap == 1:
            recommendation = LEVEL_RECOMMENDATION["intermediate"]
        else:
            recommendation = LEVEL_RECOMMENDATION["advanced"]

        gaps.append({
            "skill_id": skill.id,
            "skill_name": skill.name,
            "current_level": current,
            "required_level": required,
            "gap_score": gap,
            "priority": priority,
            "is_required": career_skill.is_required,
            "recommendation": recommendation,
        })

    readiness = (
        Decimal(str(weighted_score / total_weight * 100))
        .quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    )

    gaps.sort(
        key=lambda item: (
            not item["is_required"],
            -item["gap_score"],
            item["skill_name"],
        )
    )

    ai_result = generate_skill_gap_explanation(
        career_title=career.title,
        readiness_percentage=float(readiness),
        gaps=gaps,
    )

    return {
        "career_id": career.id,
        "career_title": career.title,
        "total_required_skills": len(required_rows),
        "matched_skills": matched,
        "missing_skills": missing,
        "readiness_percentage": readiness,
        "gaps": gaps,
        "summary": (
            f"You currently meet {matched} of {len(required_rows)} "
            f"career skill requirements. Your readiness score is "
            f"{readiness}%."
        ),
        "ai_overview": ai_result["overview"],
        "action_plan": ai_result["action_plan"],
    }


def save_skill_gap_report(
    db,
    user_id,
    analysis: dict,
):
    report = SkillGapReport(
        user_id=user_id,
        career_id=analysis["career_id"],
        readiness_percentage=analysis["readiness_percentage"],
        total_required_skills=analysis["total_required_skills"],
        matched_skills=analysis["matched_skills"],
        missing_skills=analysis["missing_skills"],
        ai_overview=analysis["ai_overview"],
    )

    report.items = [
        SkillGapItem(
            skill_id=item["skill_id"],
            current_level=item["current_level"],
            required_level=item["required_level"],
            gap_score=item["gap_score"],
            priority=item["priority"],
            is_required=item["is_required"],
            recommendation=item["recommendation"],
        )
        for item in analysis["gaps"]
    ]

    return skill_gap_repository.create_report(db, report)