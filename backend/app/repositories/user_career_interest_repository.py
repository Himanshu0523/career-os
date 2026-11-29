
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.user_career_interest import UserCareerInterest


def list_user_career_interests(db: Session, user_id):
    statement = (
        select(UserCareerInterest)
        .options(selectinload(UserCareerInterest.career))
        .where(UserCareerInterest.user_id == user_id)
        .order_by(UserCareerInterest.created_at.desc())
    )

    return list(db.scalars(statement).all())


def get_user_career_interest(
    db: Session,
    user_id,
    career_id,
):
    statement = select(UserCareerInterest).where(
        UserCareerInterest.user_id == user_id,
        UserCareerInterest.career_id == career_id,
    )

    return db.scalar(statement)


def create_user_career_interest(
    db: Session,
    user_id,
    career_id,
):
    interest = UserCareerInterest(
        user_id=user_id,
        career_id=career_id,
    )

    db.add(interest)
    db.flush()
    db.refresh(interest)

    return interest


def delete_user_career_interest(db: Session, interest):
    db.delete(interest)
    db.flush()

