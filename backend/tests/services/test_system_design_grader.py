import asyncio
from unittest.mock import AsyncMock, patch

from app.services.system_design_grader import (
    SystemDesignGradeSchema,
    SystemDesignRubric,
    _unavailable_grade,
    grade_system_design,
)


PASSING_GRADE = SystemDesignGradeSchema(
    overall_score=86,
    rubric=SystemDesignRubric(
        scalability=88,
        reliability_and_failover=85,
        data_modeling=82,
        bottleneck_mitigation=87,
        diagram_clarity=88,
    ),
    single_points_of_failure=["Add multi-AZ replication for the idempotency cluster"],
    strong_decisions=["Decoupled channel workers", "Included a DLQ with backoff"],
    architect_summary="Production-ready asynchronous fanout architecture.",
)


def test_system_design_pass_threshold_and_upgrade_signal():
    with patch(
        "app.services.system_design_grader._structured_llm_call",
        new=AsyncMock(return_value=PASSING_GRADE),
    ):
        result = asyncio.run(
            grade_system_design(
                title="Notification Fanout",
                scale_targets={"qps": "50k"},
                must_cover_components=["Queue", "DLQ"],
                reference_architecture="Gateway -> Queue -> Workers",
                mermaid_diagram="flowchart LR\nA --> B",
                architecture_notes="We partition by channel and use idempotency keys.",
            )
        )

    assert result["passed"] is True
    assert result["overall_score"] == 86
    assert result["rubric_scores"]["scalability"] == 88
    assert result["ai_feedback"]["strong_decisions"] == [
        "Decoupled channel workers",
        "Included a DLQ with backoff",
    ]


def test_system_design_unavailable_ai_does_not_pass():
    with patch(
        "app.services.system_design_grader._structured_llm_call",
        new=AsyncMock(return_value=_unavailable_grade()),
    ):
        result = asyncio.run(
            grade_system_design(
                title="Notification Fanout",
                scale_targets={},
                must_cover_components=[],
                reference_architecture="",
                mermaid_diagram="flowchart LR\nA --> B",
                architecture_notes="Short but valid submission text.",
            )
        )

    assert result["passed"] is False
    assert result["overall_score"] == 0