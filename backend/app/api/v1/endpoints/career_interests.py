
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.user_career_interest import (
    UserCareerInterestCreate,
    UserCareerInterestResponse,
)
from app.services.user_career_interest_service import (
    UserCareerInterestService,
)

router = APIRouter()


@router.get(
    "",
    response_model=list[UserCareerInterestResponse],
)
def get_my_career_interests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return UserCareerInterestService.get_my_career_interests(
        db=db,
        user_id=current_user.id,
    )


@router.post(
    "",
    response_model=UserCareerInterestResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_career_interest(
    payload: UserCareerInterestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return UserCareerInterestService.add_career_interest(
            db=db,
            user_id=current_user.id,
            career_id=payload.career_id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.delete(
    "/{career_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_career_interest(
    career_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    removed = UserCareerInterestService.remove_career_interest(
        db=db,
        user_id=current_user.id,
        career_id=career_id,
    )

    if not removed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Career interest not found",
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)
