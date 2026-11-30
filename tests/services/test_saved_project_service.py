
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException

from app.services import saved_project_service


def test_save_project_creates_saved_record(monkeypatch):
    db = MagicMock()

    project = SimpleNamespace(
        id="project-1",
        is_active=True,
    )
    saved = SimpleNamespace(
        id="saved-1",
        user_id="user-1",
        project_id="project-1",
        status="saved",
    )

    db.scalar.side_effect = [
        project,  # Active project lookup
        None,     # No existing saved project
        saved,    # Reload saved project
    ]

    monkeypatch.setattr(
        saved_project_service,
        "SavedProject",
        MagicMock(return_value=saved),
    )

    result = saved_project_service.save_project(
        db=db,
        user_id="user-1",
        project_id="project-1",
    )

    assert result.status == "saved"
    db.add.assert_called_once_with(saved)
    db.commit.assert_called_once()


def test_save_project_rejects_unknown_project():
    db = MagicMock()
    db.scalar.return_value = None

    with pytest.raises(HTTPException) as exc:
        saved_project_service.save_project(
            db=db,
            user_id="user-1",
            project_id="unknown",
        )

    assert exc.value.status_code == 404
    db.commit.assert_not_called()


def test_save_project_does_not_create_duplicate(monkeypatch):
    db = MagicMock()

    project = SimpleNamespace(id="project-1", is_active=True)
    existing = SimpleNamespace(id="saved-1")

    db.scalar.side_effect = [
        project,
        existing,
        existing,
    ]

    result = saved_project_service.save_project(
        db=db,
        user_id="user-1",
        project_id="project-1",
    )

    assert result.id == "saved-1"
    db.add.assert_not_called()
    db.commit.assert_not_called()


def test_update_saved_project_status_to_completed():
    db = MagicMock()

    saved = SimpleNamespace(
        id="saved-1",
        user_id="user-1",
        status="in_progress",
        completed_at=None,
    )

    db.scalar.side_effect = [saved, saved]

    result = saved_project_service.update_saved_project_status(
        db=db,
        user_id="user-1",
        saved_project_id="saved-1",
        new_status="completed",
    )

    assert result.status == "completed"
    assert isinstance(result.completed_at, datetime)
    assert result.completed_at.tzinfo == timezone.utc
    db.commit.assert_called_once()


def test_update_saved_project_status_clears_completion_date():
    db = MagicMock()

    saved = SimpleNamespace(
        id="saved-1",
        user_id="user-1",
        status="completed",
        completed_at=datetime.now(timezone.utc),
    )

    db.scalar.side_effect = [saved, saved]

    result = saved_project_service.update_saved_project_status(
        db=db,
        user_id="user-1",
        saved_project_id="saved-1",
        new_status="in_progress",
    )

    assert result.status == "in_progress"
    assert result.completed_at is None


def test_update_saved_project_rejects_invalid_status():
    db = MagicMock()

    with pytest.raises(HTTPException) as exc:
        saved_project_service.update_saved_project_status(
            db=db,
            user_id="user-1",
            saved_project_id="saved-1",
            new_status="invalid",
        )

    assert exc.value.status_code == 422
    db.scalar.assert_not_called()
