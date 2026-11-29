
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class CareerSkillCreate(BaseModel):
    skill_id: UUID
    proficiency_level: str = Field(default="beginner")
    is_required: bool = True


class CareerSkillResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    career_id: UUID
    skill_id: UUID
    proficiency_level: str
    is_required: bool
