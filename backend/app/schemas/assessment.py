import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


Option = Literal["A", "B", "C", "D"]


class AssessmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    skill_id: uuid.UUID
    difficulty: str
    duration_minutes: int


class QuestionPublicResponse(BaseModel):
    id: uuid.UUID
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    marks: int


class AssessmentStartResponse(BaseModel):
    attempt_id: uuid.UUID
    expires_at: datetime
    assessment: AssessmentResponse
    questions: list[QuestionPublicResponse]


class AnswerSubmission(BaseModel):
    question_id: uuid.UUID
    selected_option: Option


class SaveAnswerRequest(BaseModel):
    question_id: uuid.UUID
    selected_option: Option


class SaveAnswerResponse(BaseModel):
    message: str
    question_id: uuid.UUID
    selected_option: Option


class AssessmentSubmission(BaseModel):
    answers: list[AnswerSubmission] = Field(default_factory=list)


class QuestionResult(BaseModel):
    question_id: uuid.UUID
    selected_option: Option | None
    correct_option: Option
    is_correct: bool
    marks_awarded: int
    explanation: str | None


class AssessmentResult(BaseModel):
    attempt_id: uuid.UUID
    score: int
    total_marks: int
    percentage: Decimal
    correct_answers: int
    total_questions: int
    submitted_at: datetime
    integrity_score: int = 100
    integrity_flag: str = "clean"
    answers: list[QuestionResult]


class AssessmentHistoryItem(BaseModel):
    attempt_id: uuid.UUID
    assessment_id: uuid.UUID
    assessment_title: str
    score: int
    total_marks: int
    percentage: Decimal
    status: str
    submitted_at: datetime | None
    integrity_score: int = 100
    integrity_flag: str = "clean"