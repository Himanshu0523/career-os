
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.career_category import CareerCategory


def get_category_by_id(db: Session, category_id):
    return db.scalar(
        select(CareerCategory).where(
            CareerCategory.id == category_id
        )
    )


def get_category_by_slug(db: Session, slug: str):
    return db.scalar(
        select(CareerCategory).where(
            CareerCategory.slug == slug
        )
    )


def list_categories(db: Session):
    statement = select(CareerCategory).order_by(
        CareerCategory.name.asc()
    )
    return list(db.scalars(statement).all())


def create_category(db: Session, category_data):
    category = CareerCategory(**category_data.model_dump())

    db.add(category)
    db.flush()
    db.refresh(category)

    return category
