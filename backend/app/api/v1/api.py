
from fastapi import APIRouter

from app.api.v1.endpoints import (
    career_catalog,
    career_interests,
)

api_router = APIRouter()

# Preserve your existing router registrations here.

api_router.include_router(
    career_catalog.router,
    tags=["Career Catalog"],
)

api_router.include_router(
    career_interests.router,
    prefix="/career-interests",
    tags=["Career Interests"],
)
