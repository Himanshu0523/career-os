import uuid
from types import SimpleNamespace

from fastapi.testclient import TestClient

from app.api.v1.endpoints.integrity import get_db, get_current_user
from app.main import app
from app.models.assessment_attempt import AssessmentAttempt
from app.models.assessment_integrity import AssessmentIntegrityEvent


class FakeQuery:
    def __init__(self, result):
        self.result = result

    def filter(self, *args, **kwargs):
        return self

    def first(self):
        return self.result

    def all(self):
        return self.result


class FakeDb:
    def __init__(self, attempt, events=None):
        self.attempt = attempt
        self.events = list(events or [])
        self.added = []

    def query(self, model):
        if model is AssessmentAttempt:
            return FakeQuery(self.attempt)
        if model is AssessmentIntegrityEvent:
            return FakeQuery(self.events)
        return FakeQuery(None)

    def add(self, obj):
        self.added.append(obj)
        self.events.append(obj)

    def flush(self):
        pass

    def commit(self):
        pass


def make_attempt(status="in_progress"):
    return SimpleNamespace(
        id=uuid.uuid4(),
        user_id=uuid.uuid4(),
        status=status,
        integrity_score=100,
        integrity_flag="clean",
    )


def override(db, user):
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: user


def clear():
    app.dependency_overrides.clear()


def test_telemetry_flags_heavy_pasting():
    user = SimpleNamespace(id=uuid.uuid4())
    attempt = make_attempt()
    attempt.user_id = user.id
    db = FakeDb(attempt)

    override(db, user)
    try:
        with TestClient(app) as client:
            response = client.post(
                f"/api/v1/assessments/attempts/{attempt.id}/telemetry",
                json={
                    "events": [
                        {"event_type": "paste_detected", "question_index": 0},
                        {"event_type": "paste_detected", "question_index": 1},
                        {"event_type": "paste_detected", "question_index": 2},
                    ]
                },
            )
    finally:
        clear()

    assert response.status_code == 200
    body = response.json()
    assert body["recorded"] == 3
    assert body["integrity_score"] == 55
    assert body["integrity_flag"] == "flagged"
    assert body["total_events"] == 3
    assert len(db.added) == 3


def test_telemetry_review_after_blur_and_tab_switch():
    user = SimpleNamespace(id=uuid.uuid4())
    attempt = make_attempt()
    attempt.user_id = user.id
    db = FakeDb(attempt)

    override(db, user)
    try:
        with TestClient(app) as client:
            response = client.post(
                f"/api/v1/assessments/attempts/{attempt.id}/telemetry",
                json={
                    "events": [
                        {"event_type": "window_blur"},
                        {"event_type": "tab_hidden"},
                    ]
                },
            )
    finally:
        clear()

    assert response.status_code == 200
    assert response.json()["integrity_score"] == 88
    assert response.json()["integrity_flag"] == "clean"


def test_telemetry_ignores_submitted_attempt():
    user = SimpleNamespace(id=uuid.uuid4())
    attempt = make_attempt(status="submitted")
    attempt.user_id = user.id
    db = FakeDb(attempt)

    override(db, user)
    try:
        with TestClient(app) as client:
            response = client.post(
                f"/api/v1/assessments/attempts/{attempt.id}/telemetry",
                json={"events": [{"event_type": "paste_detected"}]},
            )
    finally:
        clear()

    assert response.status_code == 200
    assert response.json()["recorded"] == 0
    assert response.json()["integrity_flag"] == "clean"
    assert db.added == []