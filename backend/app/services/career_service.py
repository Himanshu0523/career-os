
from sqlalchemy.orm import Session

from app.repositories import career_repository
from app.repositories import career_category_repository


class CareerAlreadyExistsError(Exception):
    pass


class CareerCategoryNotFoundError(Exception):
    pass


def create_career(db: Session, career_data):
    existing = career_repository.get_career_by_slug(
        db, career_data.slug
    )

    if existing:
        raise CareerAlreadyExistsError(
            "A career with this slug already exists."
        )

    category = career_category_repository.get_category_by_id(
        db, career_data.category_id
    )

    if not category:
        raise CareerCategoryNotFoundError(
            "Career category does not exist."
        )

    career = career_repository.create_career(
        db, career_data
    )

    try:
        db.commit()
        return career_repository.get_career_by_id(db, career.id)
    except Exception:
        db.rollback()
        raise


def get_careers(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    category_id=None,
    search: str | None = None,
):
    return career_repository.list_careers(
        db=db,
        page=page,
        page_size=page_size,
        category_id=category_id,
        search=search,
    )


def get_career_details(db: Session, career_id):
    return career_repository.get_career_by_id(
        db, career_id
    )


def get_career_by_slug(db: Session, slug: str):
    return career_repository.get_career_by_slug(
        db, slug
    )
