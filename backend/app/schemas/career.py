
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.career_category import CareerCategoryResponse


class CareerCreate(BaseModel):
    category_id: UUID
    title: str = Field(min_length=2, max_length=150)
    slug: str = Field(min_length=2, max_length=170)
    description: str = Field(min_length=20)
    experience_level: str = "entry"


class CareerCategorySummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: str


class CareerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    slug: str
    description: str
    experience_level: str
    is_active: bool
    category: CareerCategorySummary


class CareerListResponse(BaseModel):
    items: list[CareerResponse]
    total: int
    page: int
    page_size: int
