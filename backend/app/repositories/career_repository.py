
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models.career import Career


def get_career_by_id(db: Session, career_id):
    statement = (
        select(Career)
        .options(selectinload(Career.category))
        .where(Career.id == career_id)
    )

    return db.scalar(statement)


def get_career_by_slug(db: Session, slug: str):
    statement = (
        select(Career)
        .options(selectinload(Career.category))
        .where(Career.slug == slug)
    )

    return db.scalar(statement)


def list_careers(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    category_id=None,
    search: str | None = None,
):
    statement = (
        select(Career)
        .options(selectinload(Career.category))
        .where(Career.is_active.is_(True))
    )

    count_statement = (
        select(func.count())
        .select_from(Career)
        .where(Career.is_active.is_(True))
    )

    if category_id:
        statement = statement.where(Career.category_id == category_id)
        count_statement = count_statement.where(
            Career.category_id == category_id
        )

    if search:
        search_filter = Career.title.ilike(f"%{search.strip()}%")
        statement = statement.where(search_filter)
        count_statement = count_statement.where(search_filter)

    total = db.scalar(count_statement) or 0

    statement = (
        statement
        .order_by(Career.title.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    items = list(db.scalars(statement).all())

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }


def create_career(db: Session, career_data):
    career = Career(**career_data.model_dump())

    db.add(career)
    db.flush()
    db.refresh(career)

    return career
