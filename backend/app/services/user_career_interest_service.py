
from sqlalchemy.orm import Session

from app.repositories import career_repository
from app.repositories import user_career_interest_repository


class CareerNotFoundError(Exception):
    pass


class CareerInterestAlreadyExistsError(Exception):
    pass


def add_career_interest(db: Session, user_id, career_id):
    career = career_repository.get_career_by_id(
        db, career_id
    )

    if not career or not career.is_active:
        raise CareerNotFoundError(
            "Career does not exist or is inactive."
        )

    existing = user_career_interest_repository.get_user_career_interest(
        db,
        user_id,
        career_id,
    )

    if existing:
        raise CareerInterestAlreadyExistsError(
            "This career is already in your interests."
        )

    interest = user_career_interest_repository.create_user_career_interest(
        db,
        user_id,
        career_id,
    )

    try:
        db.commit()
        db.refresh(interest)
        return interest
    except Exception:
        db.rollback()
        raise


def get_my_career_interests(db: Session, user_id):
    return user_career_interest_repository.list_user_career_interests(
        db, user_id
    )


def remove_career_interest(db: Session, user_id, career_id):
    interest = user_career_interest_repository.get_user_career_interest(
        db,
        user_id,
        career_id,
    )

    if not interest:
        return False

    try:
        user_career_interest_repository.delete_user_career_interest(
            db, interest
        )
        db.commit()
        return True
    except Exception:
        db.rollback()
        raise
