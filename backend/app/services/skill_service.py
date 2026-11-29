
from sqlalchemy.orm import Session

from app.repositories import skill_repository


class SkillAlreadyExistsError(Exception):
    pass


def create_skill(db: Session, skill_data):
    existing = skill_repository.get_skill_by_slug(
        db, skill_data.slug
    )

    if existing:
        raise SkillAlreadyExistsError(
            "A skill with this slug already exists."
        )

    skill = skill_repository.create_skill(db, skill_data)

    try:
        db.commit()
        db.refresh(skill)
        return skill
    except Exception:
        db.rollback()
        raise


def get_skills(db: Session):
    return skill_repository.list_skills(db)
