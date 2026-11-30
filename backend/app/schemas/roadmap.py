
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


from pydantic import BaseModel, ConfigDict, Field
from uuid import UUID


class RoadmapUpdateRequest(BaseModel):
    duration_weeks: int = Field(ge=1, le=52)
    weekly_hours: int = Field(ge=1, le=60)


class RoadmapGenerateRequest(BaseModel):
    career_id: uuid.UUID
    duration_weeks: int = Field(default=12, ge=1, le=52)
    weekly_hours: int = Field(default=10, ge=1, le=60)


class RoadmapTaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    estimated_hours: int
    sequence: int
    is_completed: bool
    resource_url: str | None


class RoadmapPhaseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    sequence: int
    duration_weeks: int
    is_completed: bool
    tasks: list[RoadmapTaskResponse]


class RoadmapResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    career_id: uuid.UUID
    title: str
    description: str | None
    duration_weeks: int
    weekly_hours: int
    status: str
    created_at: datetime
    phases: list[RoadmapPhaseResponse]


class RoadmapTaskUpdate(BaseModel):
    is_completed: bool


class RoadmapProgressResponse(BaseModel):
    roadmap_id: uuid.UUID
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    progress_percentage: float
