from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


DifficultyLevel = Literal["beginner", "intermediate", "advanced"]
ProjectStatus = Literal["saved", "in_progress", "completed"]




class ProjectAIExplanation(BaseModel):
    explanation: str
    learning_advice: list[str]



class ProjectSkillResponse(BaseModel):
    skill_id: UUID
    skill_name: str
    required_level: DifficultyLevel

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_project_skill(cls, item):
        return cls(
            skill_id=item.skill_id,
            skill_name=item.skill.name,
            required_level=item.required_level,
        )


class ProjectResponse(BaseModel):
    id: UUID
    title: str
    slug: str
    description: str
    difficulty: DifficultyLevel
    estimated_hours: int
    objectives: str | None = None
    expected_outcomes: str | None = None
    portfolio_guidance: str | None = None
    career_id: UUID | None = None
    skills: list[ProjectSkillResponse] = []

    model_config = ConfigDict(from_attributes=True)



class ProjectRecommendationResponse(ProjectResponse):
    match_score: float = Field(ge=0, le=100)
    matching_skills: list[str] = []
    skills_to_improve: list[str] = []
    recommendation_reason: str
    ai_explanation: str
    learning_advice: list[str]


class SavedProjectResponse(BaseModel):
    id: UUID
    project_id: UUID
    status: ProjectStatus
    saved_at: datetime
    completed_at: datetime | None = None
    project: ProjectResponse

    model_config = ConfigDict(from_attributes=True)


class SaveProjectRequest(BaseModel):
    project_id: UUID


class UpdateSavedProjectRequest(BaseModel):
    status: ProjectStatus