import json
from typing import List

from groq import Groq
from pydantic import BaseModel, Field

from app.core.config import settings


class SystemDesignRubric(BaseModel):
    scalability: int = Field(ge=0, le=100)
    reliability_and_failover: int = Field(ge=0, le=100)
    data_modeling: int = Field(ge=0, le=100)
    bottleneck_mitigation: int = Field(ge=0, le=100)
    diagram_clarity: int = Field(ge=0, le=100)


class SystemDesignGradeSchema(BaseModel):
    overall_score: int = Field(ge=0, le=100)
    rubric: SystemDesignRubric
    single_points_of_failure: List[str]
    strong_decisions: List[str]
    architect_summary: str


def _unavailable_grade() -> SystemDesignGradeSchema:
    return SystemDesignGradeSchema(
        overall_score=0,
        rubric=SystemDesignRubric(
            scalability=0,
            reliability_and_failover=0,
            data_modeling=0,
            bottleneck_mitigation=0,
            diagram_clarity=0,
        ),
        single_points_of_failure=["AI grading is unavailable."],
        strong_decisions=[],
        architect_summary=(
            "Add a GROQ_API_KEY to enable principal architect review. "
            "The submission was recorded but not graded."
        ),
    )


async def _structured_llm_call(
    system_prompt: str,
    user_prompt: str,
    schema_cls,
):
    api_key = settings.GROQ_API_KEY
    if not api_key:
        if schema_cls is SystemDesignGradeSchema:
            return _unavailable_grade()
        raise RuntimeError("GROQ_API_KEY is required for this model")

    try:
        client = Groq(api_key=api_key.get_secret_value())
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.2,
            response_format={"type": "json_object"},
        )
        payload = json.loads(
            response.choices[0].message.content or ""
        )
        return schema_cls.model_validate(payload)
    except Exception:
        if schema_cls is SystemDesignGradeSchema:
            return _unavailable_grade()
        raise


async def grade_system_design(
    title: str,
    scale_targets: dict,
    must_cover_components: list[str],
    reference_architecture: str,
    mermaid_diagram: str,
    architecture_notes: str,
) -> dict:
    grade = await _structured_llm_call(
        system_prompt=(
            "You are a principal distributed-systems architect grading a candidate's "
            "system design submission. Evaluate the Mermaid diagram and written "
            "trade-offs strictly against the stated QPS, latency, and failover targets."
        ),
        user_prompt=(
            f"Prompt: {title}\n"
            f"Scale Targets: {scale_targets}\n"
            f"Expected Key Concepts: {must_cover_components}\n"
            f"Reference Architecture: {reference_architecture}\n\n"
            f"Candidate Mermaid Diagram:\n{mermaid_diagram[:4000]}\n\n"
            f"Candidate Trade-offs & Capacity Notes:\n{architecture_notes[:5000]}"
        ),
        schema_cls=SystemDesignGradeSchema,
    )

    passed = grade.overall_score >= 75 and grade.rubric.scalability >= 70

    return {
        "overall_score": grade.overall_score,
        "passed": passed,
        "rubric_scores": grade.rubric.model_dump(),
        "ai_feedback": {
            "single_points_of_failure": grade.single_points_of_failure,
            "strong_decisions": grade.strong_decisions,
            "architect_summary": grade.architect_summary,
        },
    }