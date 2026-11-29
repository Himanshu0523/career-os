
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.skill import Skill


def get_skill_by_id(db: Session, skill_id):
    return db.scalar(
        select(Skill).where(Skill.id == skill_id)
    )


def get_skill_by_slug(db: Session, slug: str):
    return db.scalar(
        select(Skill).where(Skill.slug == slug)
    )


def list_skills(db: Session):
    statement = select(Skill).order_by(Skill.name.asc())
    return list(db.scalars(statement).all())


def create_skill(db: Session, skill_data):
    skill = Skill(**skill_data.model_dump())

    db.add(skill)
    db.flush()
    db.refresh(skill)

    return skill

