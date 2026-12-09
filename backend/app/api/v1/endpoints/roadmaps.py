import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.roadmap import (
    RoadmapGenerateRequest,
    RoadmapProgressResponse,
    RoadmapResponse,
    RoadmapTaskResponse,
    RoadmapTaskUpdate,
    RoadmapUpdateRequest,
)
from app.services.roadmap_service import (
    generate_and_save_roadmap,
    get_roadmap_progress,
    get_user_roadmap,
    get_user_roadmaps,
    regenerate_roadmap,
    update_task_completion,
)


router = APIRouter(prefix="/roadmaps", tags=["Learning Roadmaps"])


@router.post("/generate", response_model=RoadmapResponse)
def generate_roadmap(
    payload: RoadmapGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return generate_and_save_roadmap(
        db=db,
        user_id=current_user.id,
        career_id=payload.career_id,
        duration_weeks=payload.duration_weeks,
        weekly_hours=payload.weekly_hours,
    )


@router.get("", response_model=list[RoadmapResponse])
def list_roadmaps(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_roadmaps(db, current_user.id)


@router.get("/{roadmap_id}", response_model=RoadmapResponse)
def roadmap_details(
    roadmap_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_roadmap(
        db,
        current_user.id,
        roadmap_id,
    )


@router.patch(
    "/{roadmap_id}/tasks/{task_id}",
    response_model=RoadmapTaskResponse,
)
def update_roadmap_task(
    roadmap_id: uuid.UUID,
    task_id: uuid.UUID,
    payload: RoadmapTaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return update_task_completion(
        db=db,
        user_id=current_user.id,
        roadmap_id=roadmap_id,
        task_id=task_id,
        is_completed=payload.is_completed,
    )


@router.get(
    "/{roadmap_id}/progress",
    response_model=RoadmapProgressResponse,
)
def roadmap_progress(
    roadmap_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_roadmap_progress(
        db=db,
        user_id=current_user.id,
        roadmap_id=roadmap_id,
    )


@router.put(
    "/{roadmap_id}/regenerate",
    response_model=RoadmapResponse,
)
def regenerate_user_roadmap(
    roadmap_id: uuid.UUID,
    payload: RoadmapUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return regenerate_roadmap(
        db=db,
        user_id=current_user.id,
        roadmap_id=roadmap_id,
        duration_weeks=payload.duration_weeks,
        weekly_hours=payload.weekly_hours,
    )