from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.project import (
    ProjectRecommendationResponse,
    ProjectResponse,
    SaveProjectRequest,
    SavedProjectResponse,
    UpdateSavedProjectRequest,
)
from app.services import saved_project_service
from app.services.project_ai_service import (
    generate_project_explanation,
)
from app.services.project_recommendation_service import (
    recommend_projects,
)
from app.services.project_service import (
    get_project_by_id,
    list_projects,
)

router = APIRouter(prefix="/projects", tags=["Projects"])


def serialize_project(project):
    """Convert project ORM relationships into API response data."""

    return {
        "id": project.id,
        "title": project.title,
        "slug": project.slug,
        "description": project.description,
        "difficulty": project.difficulty,
        "estimated_hours": project.estimated_hours,
        "objectives": project.objectives,
        "expected_outcomes": project.expected_outcomes,
        "portfolio_guidance": project.portfolio_guidance,
        "career_id": project.career_id,
        "skills": [
            {
                "skill_id": item.skill_id,
                "skill_name": item.skill.name,
                "required_level": item.required_level,
            }
            for item in project.skill_links
        ],
    }


def serialize_saved_project(saved_project):
    return {
        "id": saved_project.id,
        "project_id": saved_project.project_id,
        "status": saved_project.status,
        "saved_at": saved_project.saved_at,
        "completed_at": saved_project.completed_at,
        "project": serialize_project(saved_project.project),
    }


@router.get("", response_model=list[ProjectResponse])
def browse_projects(
    difficulty: str | None = Query(
        default=None,
        pattern="^(beginner|intermediate|advanced)$",
    ),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    projects = list_projects(
        db=db,
        difficulty=difficulty,
        limit=limit,
    )

    return [
        serialize_project(project)
        for project in projects
    ]


@router.get(
    "/recommendations",
    response_model=list[ProjectRecommendationResponse],
)
def get_recommendations(
    career_id: UUID | None = None,
    limit: int = Query(default=10, ge=1, le=30),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    recommendations = recommend_projects(
        db=db,
        user_id=current_user.id,
        career_id=career_id,
        limit=limit,
    )

    results = []

    for item in recommendations:
        project_data = serialize_project(item["project"])

        ai_result = generate_project_explanation(
            project_title=item["project"].title,
            project_description=item["project"].description,
            match_score=item["match_score"],
            matching_skills=item["matching_skills"],
            skills_to_improve=item["skills_to_improve"],
        )

        results.append({
            **project_data,
            "match_score": item["match_score"],
            "matching_skills": item["matching_skills"],
            "skills_to_improve": item["skills_to_improve"],
            "recommendation_reason": item["recommendation_reason"],
            "ai_explanation": ai_result["explanation"],
            "learning_advice": ai_result["learning_advice"],
        })

    return results


@router.post(
    "/saved",
    response_model=SavedProjectResponse,
    status_code=201,
)
def save_student_project(
    payload: SaveProjectRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    saved_project = saved_project_service.save_project(
        db=db,
        user_id=current_user.id,
        project_id=payload.project_id,
    )

    return serialize_saved_project(saved_project)


@router.get(
    "/saved",
    response_model=list[SavedProjectResponse],
)
def get_student_saved_projects(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    saved_projects = saved_project_service.list_saved_projects(
        db=db,
        user_id=current_user.id,
    )

    return [
        serialize_saved_project(item)
        for item in saved_projects
    ]


@router.patch(
    "/saved/{saved_project_id}",
    response_model=SavedProjectResponse,
)
def update_student_project_status(
    saved_project_id: UUID,
    payload: UpdateSavedProjectRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    saved_project = saved_project_service.update_saved_project_status(
        db=db,
        user_id=current_user.id,
        saved_project_id=saved_project_id,
        new_status=payload.status,
    )

    return serialize_saved_project(saved_project)


@router.get("/{project_id}", response_model=ProjectResponse)
def project_details(
    project_id: UUID,
    db: Session = Depends(get_db),
):
    project = get_project_by_id(
        db=db,
        project_id=project_id,
    )

    if project is None:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    return serialize_project(project)