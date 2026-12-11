import uuid
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.main import app
from app.schemas.interview import AnswerEvaluation, InterviewQuestion
from app.services.interview_ai import (
    evaluate_interview_answer,
    generate_interview_question,
)


def make_user():
    return SimpleNamespace(id=uuid.uuid4(), is_active=True)


def make_report_with_gap(skill_name="SQL"):
    report_id = uuid.uuid4()
    career_id = uuid.uuid4()
    gap = SimpleNamespace(
        skill_name=skill_name,
        gap_score=2,
        priority="high",
        recommendation="Practice joins and query design.",
        is_required=True,
    )
    report = SimpleNamespace(
        id=report_id,
        career_id=career_id,
        readiness_percentage=Decimal("72.00"),
        items=[gap],
    )
    career = SimpleNamespace(title="Backend Developer")
    return report, gap, career


def override_dependencies(db, user):
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: user


def clear_dependencies():
    app.dependency_overrides.clear()


def test_interview_gap_returns_top_gap_and_career():
    user = make_user()
    report, gap, career = make_report_with_gap()
    db = SimpleNamespace(
        query=lambda model: SimpleNamespace(
            filter=lambda *args, **kwargs: SimpleNamespace(
                order_by=lambda *args, **kwargs: SimpleNamespace(
                    first=lambda: report
                )
            )
        ),
        get=lambda model, ident: career,
    )
    override_dependencies(db, user)

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/interviews/gap")

        assert response.status_code == 200
        body = response.json()
        assert body["has_gap"] is True
        assert body["skill_name"] == "SQL"
        assert body["career_title"] == "Backend Developer"
        assert body["readiness_percentage"] == 72.0
    finally:
        clear_dependencies()


def test_interview_question_uses_latest_gap():
    user = make_user()
    report, gap, career = make_report_with_gap()
    db = SimpleNamespace(
        query=lambda model: SimpleNamespace(
            filter=lambda *args, **kwargs: SimpleNamespace(
                order_by=lambda *args, **kwargs: SimpleNamespace(
                    first=lambda: report
                )
            )
        ),
        get=lambda model, ident: career,
    )
    override_dependencies(db, user)
    question = InterviewQuestion(
        question="Explain a practical approach to SQL, including one key trade-off.",
        topic="SQL",
        difficulty="Advanced",
        hint="Start with the query constraints and how you would test it.",
    )

    try:
        with patch(
            "app.api.v1.endpoints.interviews.generate_interview_question",
            return_value=question,
        ) as mock_generate:
            with TestClient(app) as client:
                response = client.post(
                    "/api/v1/interviews/question",
                    json={
                        "target_role": "Backend Developer",
                        "focus_skill": "SQL",
                        "difficulty": "Advanced",
                    },
                )

        assert response.status_code == 200
        assert response.json()["topic"] == "SQL"
        mock_generate.assert_called_once_with(
            target_role="Backend Developer",
            focus_skill="SQL",
            difficulty="Advanced",
        )
    finally:
        clear_dependencies()


def test_interview_question_rejects_non_gap_skill():
    user = make_user()
    report, gap, career = make_report_with_gap()
    db = SimpleNamespace(
        query=lambda model: SimpleNamespace(
            filter=lambda *args, **kwargs: SimpleNamespace(
                order_by=lambda *args, **kwargs: SimpleNamespace(
                    first=lambda: report
                )
            )
        ),
        get=lambda model, ident: career,
    )
    override_dependencies(db, user)

    try:
        with TestClient(app) as client:
            response = client.post(
                "/api/v1/interviews/question",
                json={
                    "target_role": "Backend Developer",
                    "focus_skill": "React",
                    "difficulty": "Advanced",
                },
            )

        assert response.status_code == 400
        assert "top gap" in response.json()["detail"]
    finally:
        clear_dependencies()


def test_interview_evaluate_requires_substantive_answer():
    user = make_user()
    override_dependencies(SimpleNamespace(), user)

    try:
        with TestClient(app) as client:
            response = client.post(
                "/api/v1/interviews/evaluate",
                json={"question": "Explain SQL joins.", "answer": "short"},
            )

        assert response.status_code == 400
        assert "too short" in response.json()["detail"]
    finally:
        clear_dependencies()


def test_interview_services_fallback_without_groq_key(monkeypatch):
    monkeypatch.setattr("app.core.config.settings.GROQ_API_KEY", None)

    question = generate_interview_question(
        target_role="Backend Developer",
        focus_skill="SQL",
        difficulty="Advanced",
    )
    assert question.source == "fallback"
    assert "SQL" in question.question

    evaluation = evaluate_interview_answer("What is a join?", "A join combines rows.")
    assert evaluation.source == "fallback"
    assert evaluation.score == 0


def test_interview_evaluate_returns_feedback():
    user = make_user()
    override_dependencies(SimpleNamespace(), user)
    evaluation = AnswerEvaluation(
        score=82,
        strengths=["Clear structure", "Good trade-off discussion"],
        missing_concepts=["Indexing strategy"],
        improved_answer="Define the workload, choose indexes, and benchmark.",
    )

    try:
        with patch(
            "app.api.v1.endpoints.interviews.evaluate_interview_answer",
            return_value=evaluation,
        ) as mock_evaluate:
            with TestClient(app) as client:
                response = client.post(
                    "/api/v1/interviews/evaluate",
                    json={
                        "question": "How would you design a SQL query?",
                        "answer": "I would start with the access pattern and choose indexes.",
                    },
                )

        assert response.status_code == 200
        assert response.json()["score"] == 82
        mock_evaluate.assert_called_once()
    finally:
        clear_dependencies()