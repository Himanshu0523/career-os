
from sqlalchemy.orm import Session

from app.repositories import career_category_repository as repository


class CategoryAlreadyExistsError(Exception):
    pass


def create_category(db: Session, category_data):
    existing = repository.get_category_by_slug(
        db, category_data.slug
    )

    if existing:
        raise CategoryAlreadyExistsError(
            "A category with this slug already exists."
        )

    category = repository.create_category(db, category_data)

    try:
        db.commit()
        db.refresh(category)
        return category
    except Exception:
        db.rollback()
        raise


def get_categories(db: Session):
    return repository.list_categories(db)
