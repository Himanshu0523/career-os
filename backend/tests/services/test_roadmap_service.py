from types import SimpleNamespace
from unittest.mock import MagicMock
from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.services.roadmap_service import (
    update_task_completion,
    get_roadmap_progress,
)


def make_roadmap():
    task_one = SimpleNamespace(
        id=uuid4(),
        is_completed=False,
        title="Learn Python",
        phase=None,
    )
    task_two = SimpleNamespace(
        id=uuid4(),
        is_completed=True,
        title="Practice SQL",
        phase=None,
    )

    phase = SimpleNamespace(
        id=uuid4(),
        is_completed=False,
        tasks=[task_one, task_two],
        roadmap=None,
    )

    roadmap = SimpleNamespace(
        id=uuid4(),
        status="active",
        phases=[phase],
    )

    task_one.phase = phase
    task_two.phase = phase
    phase.roadmap = roadmap

    return roadmap, phase, task_one, task_two


def test_update_task_completion():
    db = MagicMock()
    roadmap, phase, task, task_two = make_roadmap()
    task_two.is_completed = False
    db.scalar.return_value = task

    result = update_task_completion(
        db=db,
        user_id=uuid4(),
        roadmap_id=roadmap.id,
        task_id=task.id,
        is_completed=True,
    )

    assert result.is_completed is True
    assert phase.is_completed is False
    assert roadmap.status == "active"
    db.commit.assert_called_once()


def test_update_task_rejects_missing_task():
    db = MagicMock()
    db.scalar.return_value = None

    with pytest.raises(HTTPException) as exc:
        update_task_completion(
            db=db,
            user_id=uuid4(),
            roadmap_id=uuid4(),
            task_id=uuid4(),
            is_completed=True,
        )

    assert exc.value.status_code == 404
    db.commit.assert_not_called()


def test_roadmap_progress_calculation():
    db = MagicMock()
    roadmap, _, _, _ = make_roadmap()

    from app.services import roadmap_service

    roadmap_service.get_user_roadmap = MagicMock(
        return_value=roadmap
    )

    result = get_roadmap_progress(
        db=db,
        user_id=uuid4(),
        roadmap_id=roadmap.id,
    )

    assert result["total_tasks"] == 2
    assert result["completed_tasks"] == 1
    assert result["pending_tasks"] == 1
    assert result["progress_percentage"] == 50.0


def test_regeneration_preserves_matching_completed_tasks():
    from app.services import roadmap_service

    db = MagicMock()

    old_task = SimpleNamespace(
        title="Learn Python",
        is_completed=True,
    )
    old_phase = SimpleNamespace(tasks=[old_task])

    roadmap = SimpleNamespace(
        id=uuid4(),
        career_id=uuid4(),
        phases=[old_phase],
        duration_weeks=12,
        weekly_hours=10,
        status="active",
    )

    roadmap_service.get_user_roadmap = MagicMock(
        return_value=roadmap
    )
    roadmap_service.calculate_skill_gap = MagicMock(
        return_value={"gaps": []}
    )
    roadmap_service.generate_roadmap_content = MagicMock(
        return_value=[
            {
                "title": "Foundation",
                "description": "Foundation phase",
                "weeks": 4,
                "tasks": [
                    {
                        "title": "Learn Python",
                        "description": "Study Python",
                        "estimated_hours": 5,
                        "resource_url": None,
                    }
                ],
            }
        ]
    )

    result = roadmap_service.regenerate_roadmap(
        db=db,
        user_id=uuid4(),
        roadmap_id=roadmap.id,
        duration_weeks=12,
        weekly_hours=10,
    )

    assert result.phases[0].tasks[0].is_completed is True
    db.commit.assert_called_once()