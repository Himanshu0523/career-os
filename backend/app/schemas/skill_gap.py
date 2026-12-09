import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class SavedSkillGapItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    skill_id: uuid.UUID
    skill_name: str
    current_level: str
    required_level: str
    gap_score: int
    priority: str
    is_required: bool
    recommendation: str


class SavedSkillGapReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    career_id: uuid.UUID
    readiness_percentage: Decimal
    total_required_skills: int
    matched_skills: int
    missing_skills: int
    ai_overview: str
    created_at: datetime
    items: list[SavedSkillGapItemResponse]


class SkillGapItem(BaseModel):
    skill_id: uuid.UUID
    skill_name: str
    current_level: str
    required_level: str
    gap_score: int
    priority: str
    is_required: bool
    recommendation: str


class SkillGapReportResponse(BaseModel):
    career_id: uuid.UUID
    career_title: str
    total_required_skills: int
    matched_skills: int
    missing_skills: int
    readiness_percentage: Decimal
    gaps: list[SkillGapItem]
    summary: str
    ai_overview: str
    action_plan: list[dict]


class SkillGapGenerateRequest(BaseModel):
    career_id: uuid.UUID