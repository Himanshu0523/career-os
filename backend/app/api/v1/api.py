
from fastapi import APIRouter

from app.api.v1.endpoints import (
    career_catalog,
    career_interests,
    credentials,
    integrity,
    interviews,
    public_profile,
    system_design,
)
from app.api.v1.endpoints import user_skills

from app.api.v1.endpoints import skill_gaps
from app.api.v1.endpoints import assessments
from app.api.v1.endpoints import skill_gap_reports

from app.api.v1.endpoints import projects
from app.api.v1.endpoints import roadmaps


api_router = APIRouter()

# Career Catalog
api_router.include_router(
    career_catalog.router,
    tags=["Career Catalog"],
)

# Career Interests
api_router.include_router(
    career_interests.router,
    prefix="/career-interests",
    tags=["Career Interests"],
)


api_router.include_router(assessments.router)
api_router.include_router(user_skills.router)

api_router.include_router(skill_gaps.router)
api_router.include_router(skill_gap_reports.router)

api_router.include_router(projects.router)
api_router.include_router(roadmaps.router)
api_router.include_router(interviews.router)
api_router.include_router(integrity.router)
api_router.include_router(system_design.router)
api_router.include_router(credentials.router)
api_router.include_router(public_profile.router)
