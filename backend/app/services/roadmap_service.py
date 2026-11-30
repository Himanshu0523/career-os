
import uuid

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.career import Career
from app.models.roadmap import Roadmap, RoadmapPhase, RoadmapTask
from app.services.skill_gap_service import calculate_skill_gap
from app.services.roadmap_generator import generate_roadmap_content


def generate_and_save_roadmap(
    db: Session,
    user_id: uuid.UUID,
    career_id: uuid.UUID,
    duration_weeks: int,
    weekly_hours: int,
):
    career = db.scalar(
        select(Career).where(Career.id == career_id)
    )

    if career is None:
        raise HTTPException(status_code=404, detail="Career not found")

    analysis = calculate_skill_gap(
        db=db,
        user_id=user_id,
        career_id=career_id,
    )

    generated_phases = generate_roadmap_content(
        gaps=analysis["gaps"],
        duration_weeks=duration_weeks,
        weekly_hours=weekly_hours,
    )

    roadmap = Roadmap(
        user_id=user_id,
        career_id=career_id,
        title=f"{career.title} Learning Roadmap",
        description=(
            f"A personalised {duration_weeks}-week learning plan "
            f"based on your current career skill gaps."
        ),
        duration_weeks=duration_weeks,
        weekly_hours=weekly_hours,
        status="active",
    )

    for phase_index, phase_data in enumerate(generated_phases, start=1):
        phase = RoadmapPhase(
            title=phase_data["title"],
            description=phase_data["description"],
            sequence=phase_index,
            duration_weeks=phase_data["weeks"],
        )

        for task_index, task_data in enumerate(
            phase_data["tasks"],
            start=1,
        ):
            phase.tasks.append(
                RoadmapTask(
                    title=task_data["title"],
                    description=task_data["description"],
                    estimated_hours=task_data["estimated_hours"],
                    sequence=task_index,
                    resource_url=task_data["resource_url"],
                )
            )

        roadmap.phases.append(phase)

    try:
        db.add(roadmap)
        db.commit()
        db.refresh(roadmap)
    except Exception:
        db.rollback()
        raise

    return get_user_roadmap(db, user_id, roadmap.id)


def get_user_roadmap(
    db: Session,
    user_id: uuid.UUID,
    roadmap_id: uuid.UUID,
):
    statement = (
        select(Roadmap)
        .options(
            selectinload(Roadmap.phases)
            .selectinload(RoadmapPhase.tasks)
        )
        .where(
            Roadmap.id == roadmap_id,
            Roadmap.user_id == user_id,
        )
    )

    roadmap = db.scalar(statement)

    if roadmap is None:
        raise HTTPException(
            status_code=404,
            detail="Roadmap not found",
        )

    return roadmap


def get_user_roadmaps(
    db: Session,
    user_id: uuid.UUID,
):
    statement = (
        select(Roadmap)
        .options(
            selectinload(Roadmap.phases)
            .selectinload(RoadmapPhase.tasks)
        )
        .where(Roadmap.user_id == user_id)
        .order_by(Roadmap.created_at.desc())
    )

    return db.scalars(statement).all()



def update_task_completion(
    db: Session,
    user_id,
    roadmap_id,
    task_id,
    is_completed: bool,
):
    """Update a task only if it belongs to the logged-in user's roadmap."""

    statement = (
        select(RoadmapTask)
        .join(RoadmapPhase, RoadmapTask.phase_id == RoadmapPhase.id)
        .join(Roadmap, RoadmapPhase.roadmap_id == Roadmap.id)
        .where(
            Roadmap.id == roadmap_id,
            Roadmap.user_id == user_id,
            RoadmapTask.id == task_id,
        )
    )

    task = db.scalar(statement)

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Roadmap task not found",
        )

    task.is_completed = is_completed
    phase = task.phase

    # A phase is completed only when it has tasks and all are completed.
    phase.is_completed = bool(phase.tasks) and all(
        item.is_completed for item in phase.tasks
    )

    roadmap = phase.roadmap

    all_tasks = [
        item
        for roadmap_phase in roadmap.phases
        for item in roadmap_phase.tasks
    ]

    if all_tasks and all(item.is_completed for item in all_tasks):
        roadmap.status = "completed"
    elif roadmap.status != "archived":
        roadmap.status = "active"

    try:
        db.commit()
        db.refresh(task)
    except Exception:
        db.rollback()
        raise

    return task


def get_roadmap_progress(
    db: Session,
    user_id,
    roadmap_id,
):
    """Calculate progress for a roadmap owned by the current user."""

    roadmap = get_user_roadmap(db, user_id, roadmap_id)

    tasks = [
        task
        for phase in roadmap.phases
        for task in phase.tasks
    ]

    total_tasks = len(tasks)
    completed_tasks = sum(
        1 for task in tasks if task.is_completed
    )
    pending_tasks = total_tasks - completed_tasks

    progress_percentage = (
        round((completed_tasks / total_tasks) * 100, 2)
        if total_tasks
        else 0.0
    )

    return {
        "roadmap_id": roadmap.id,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "progress_percentage": progress_percentage,
    }



def regenerate_roadmap(
    db: Session,
    user_id,
    roadmap_id,
    duration_weeks: int,
    weekly_hours: int,
):
    roadmap = get_user_roadmap(db, user_id, roadmap_id)

    # Preserve completion status using normalized task titles.
    completed_titles = {
        task.title.strip().casefold()
        for phase in roadmap.phases
        for task in phase.tasks
        if task.is_completed
    }

    analysis = calculate_skill_gap(
        db,
        user_id,
        roadmap.career_id,
    )

    generated_phases = generate_roadmap_content(
        gaps=analysis["gaps"],
        duration_weeks=duration_weeks,
        weekly_hours=weekly_hours,
    )

    try:
        # Remove old phases and their tasks through ORM cascade.
        roadmap.phases.clear()

        roadmap.duration_weeks = duration_weeks
        roadmap.weekly_hours = weekly_hours
        roadmap.status = "active"

        for phase_index, phase_data in enumerate(
            generated_phases,
            start=1,
        ):
            phase = RoadmapPhase(
                title=phase_data["title"],
                description=phase_data["description"],
                sequence=phase_index,
                duration_weeks=phase_data["weeks"],
            )

            for task_index, task_data in enumerate(
                phase_data["tasks"],
                start=1,
            ):
                task_title = task_data["title"]

                phase.tasks.append(
                    RoadmapTask(
                        title=task_title,
                        description=task_data["description"],
                        estimated_hours=task_data["estimated_hours"],
                        sequence=task_index,
                        resource_url=task_data.get("resource_url"),
                        is_completed=(
                            task_title.strip().casefold()
                            in completed_titles
                        ),
                    )
                )

            phase.is_completed = bool(phase.tasks) and all(
                task.is_completed for task in phase.tasks
            )

            roadmap.phases.append(phase)

        all_tasks = [
            task
            for phase in roadmap.phases
            for task in phase.tasks
        ]

        if all_tasks and all(task.is_completed for task in all_tasks):
            roadmap.status = "completed"

        db.commit()

    except Exception:
        db.rollback()
        raise

    return get_user_roadmap(db, user_id, roadmap_id)
