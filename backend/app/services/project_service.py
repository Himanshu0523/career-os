
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.project import Project
from app.models.project_skill import ProjectSkill


def list_projects(
    db: Session,
    difficulty: str | None = None,
    limit: int = 50,
):
    query = (
        select(Project)
        .options(
            selectinload(Project.skill_links).selectinload(
                ProjectSkill.skill
            )
        )
        .where(Project.is_active.is_(True))
    )

    if difficulty:
        query = query.where(Project.difficulty == difficulty)

    return db.scalars(
        query.order_by(Project.title).limit(limit)
    ).unique().all()


def get_project_by_id(db: Session, project_id):
    return db.scalar(
        select(Project)
        .options(
            selectinload(Project.skill_links).selectinload(
                ProjectSkill.skill
            )
        )
        .where(
            Project.id == project_id,
            Project.is_active.is_(True),
        )
    )
