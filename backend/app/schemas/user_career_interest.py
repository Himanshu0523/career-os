
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class UserCareerInterestCreate(BaseModel):
    career_id: UUID


class UserCareerInterestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    career_id: UUID
