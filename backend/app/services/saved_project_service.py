from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.models.project import Project
from app.models.project_skill import ProjectSkill
from app.models.saved_project import SavedProject

VALID_STATUSES = {"saved", "in_progress", "completed"}


def _saved_project_query():
    return select(SavedProject).options(
        selectinload(SavedProject.project)
        .selectinload(Project.skill_links)
        .selectinload(ProjectSkill.skill)
    )


def save_project(
    db: Session,
    user_id,
    project_id,
):
    project = db.scalar(
        select(Project).where(
            Project.id == project_id,
            Project.is_active.is_(True),
        )
    )

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    existing = db.scalar(
        select(SavedProject).where(
            SavedProject.user_id == user_id,
            SavedProject.project_id == project_id,
        )
    )

    if existing is not None:
        return db.scalar(
            _saved_project_query().where(
                SavedProject.id == existing.id
            )
        )

    saved_project = SavedProject(
        user_id=user_id,
        project_id=project_id,
        status="saved",
    )

    db.add(saved_project)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        existing = db.scalar(
            _saved_project_query().where(
                SavedProject.user_id == user_id,
                SavedProject.project_id == project_id,
            )
        )
        if existing is not None:
            return existing
        raise

    return db.scalar(
        _saved_project_query().where(
            SavedProject.id == saved_project.id
        )
    )


def list_saved_projects(
    db: Session,
    user_id,
):
    statement = (
        _saved_project_query()
        .where(SavedProject.user_id == user_id)
        .order_by(SavedProject.saved_at.desc())
    )
    return db.scalars(statement).all()


def update_saved_project_status(
    db: Session,
    user_id,
    saved_project_id,
    new_status: str,
):
    if new_status not in VALID_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid project status",
        )

    saved_project = db.scalar(
        _saved_project_query().where(
            SavedProject.user_id == user_id,
            SavedProject.id == saved_project_id,
        )
    )

    if saved_project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Saved project not found",
        )

    saved_project.status = new_status
    saved_project.completed_at = (
        datetime.now(timezone.utc) if new_status == "completed" else None
    )

    db.commit()
    db.refresh(saved_project)

    return db.scalar(
        _saved_project_query().where(
            SavedProject.id == saved_project.id
        )
    )