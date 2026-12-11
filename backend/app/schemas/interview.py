import uuid
from typing import Literal

from pydantic import BaseModel, Field


class InterviewQuestionRequest(BaseModel):
    target_role: str = "Full-Stack Engineer"
    focus_skill: str = Field(min_length=1)
    difficulty: Literal["Beginner", "Intermediate", "Advanced"] = "Advanced"


class InterviewEvaluateRequest(BaseModel):
    question: str = Field(min_length=1)
    answer: str = Field(min_length=1)


class InterviewQuestion(BaseModel):
    question: str = Field(min_length=10)
    topic: str = Field(min_length=1)
    difficulty: str = Field(min_length=1)
    hint: str = Field(min_length=1)
    source: Literal["ai", "fallback"] = "ai"


class AnswerEvaluation(BaseModel):
    score: int = Field(ge=0, le=100)
    strengths: list[str]
    missing_concepts: list[str]
    improved_answer: str
    source: Literal["ai", "fallback"] = "ai"


class InterviewGapResponse(BaseModel):
    has_gap: bool
    career_id: uuid.UUID | None = None
    career_title: str | None = None
    readiness_percentage: float | None = None
    skill_name: str | None = None
    gap_score: int | None = None
    priority: str | None = None
    recommendation: str | None = None
    report_id: uuid.UUID | None = None