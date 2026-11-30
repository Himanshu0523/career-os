
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.project import Project
from app.models.project_skill import ProjectSkill
from app.models.user_skill import UserSkill


LEVEL_SCORE = {
    "beginner": 1,
    "intermediate": 2,
    "advanced": 3,
}


def recommend_projects(
    db: Session,
    user_id,
    career_id=None,
    limit: int = 10,
):
    """
    Recommend projects using deterministic skill matching.

    Higher scores are given to projects that develop skills
    the student currently lacks or needs to improve.
    """

    query = (
        select(Project)
        .options(
            selectinload(Project.skill_links).selectinload(
                ProjectSkill.skill
            )
        )
        .where(Project.is_active.is_(True))
    )

    if career_id is not None:
        query = query.where(
            (Project.career_id == career_id)
            | (Project.career_id.is_(None))
        )

    projects = db.scalars(query).unique().all()

    user_skills = db.scalars(
        select(UserSkill).where(UserSkill.user_id == user_id)
    ).all()

    current_levels = {
        skill.skill_id: skill.proficiency_level
        for skill in user_skills
    }

    recommendations = []

    for project in projects:
        total_skills = len(project.skill_links)

        if total_skills == 0:
            continue

        matching_skills = []
        skills_to_improve = []
        total_score = 0

        for project_skill in project.skill_links:
            skill = project_skill.skill

            required_score = LEVEL_SCORE[
                project_skill.required_level
            ]

            current_level = current_levels.get(
                project_skill.skill_id
            )

            current_score = (
                LEVEL_SCORE[current_level]
                if current_level
                else 0
            )

            if current_score >= required_score:
                matching_skills.append(skill.name)
                total_score += 100
            else:
                skills_to_improve.append(skill.name)

                # Reward projects that are achievable but
                # still help the student develop.
                if current_score == 0:
                    total_score += 40
                else:
                    total_score += (
                        current_score / required_score
                    ) * 60

        match_score = round(
            total_score / total_skills,
            2,
        )

        if skills_to_improve:
            reason = (
                "This project can help you develop "
                + ", ".join(skills_to_improve)
                + "."
            )
        else:
            reason = (
                "Your current skill levels match this "
                "project's requirements."
            )

        recommendations.append({
            "project": project,
            "match_score": match_score,
            "matching_skills": matching_skills,
            "skills_to_improve": skills_to_improve,
            "recommendation_reason": reason,
        })

    recommendations.sort(
        key=lambda item: (
            -item["match_score"],
            item["project"].estimated_hours,
        )
    )

    return recommendations[:limit]
