
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.career_category import CareerCategoryResponse
from app.schemas.career import CareerListResponse, CareerResponse
from app.schemas.skill import SkillResponse

from app.services import (
    career_category_service,
    career_service,
    skill_service,
)

router = APIRouter()


@router.get(
    "/career-categories",
    response_model=list[CareerCategoryResponse],
)
def list_career_categories(
    db: Session = Depends(get_db),
):
    return career_category_service.get_categories(db)


@router.get(
    "/careers",
    response_model=CareerListResponse,
)
def list_careers(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    category_id: UUID | None = None,
    search: str | None = Query(
        default=None,
        min_length=1,
        max_length=100,
    ),
    db: Session = Depends(get_db),
):
    return career_service.get_careers(
        db=db,
        page=page,
        page_size=page_size,
        category_id=category_id,
        search=search,
    )


@router.get(
    "/careers/slug/{slug}",
    response_model=CareerResponse,
)
def get_career_by_slug(
    slug: str,
    db: Session = Depends(get_db),
):
    career = career_service.get_career_by_slug(db, slug)

    if not career or not career.is_active:
        raise HTTPException(
            status_code=404,
            detail="Career not found",
        )

    return career


@router.get(
    "/careers/{career_id}",
    response_model=CareerResponse,
)
def get_career_by_id(
    career_id: UUID,
    db: Session = Depends(get_db),
):
    career = career_service.get_career_details(db, career_id)

    if not career or not career.is_active:
        raise HTTPException(
            status_code=404,
            detail="Career not found",
        )

    return career


@router.get(
    "/skills",
    response_model=list[SkillResponse],
)
def list_skills(
    db: Session = Depends(get_db),
):
    return skill_service.get_skills(db)
