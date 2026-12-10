
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.skill_gap_report import SkillGapItem, SkillGapReport


def create_report(db: Session, report: SkillGapReport):
    try:
        db.add(report)
        db.commit()
        db.refresh(report)
        return report
    except Exception:
        db.rollback()
        raise


def get_user_reports(db: Session, user_id: uuid.UUID):
    statement = (
        select(SkillGapReport)
        .options(
            selectinload(SkillGapReport.items).selectinload(
                SkillGapItem.skill
            )
        )
        .where(SkillGapReport.user_id == user_id)
        .order_by(SkillGapReport.created_at.desc())
    )

    return db.scalars(statement).all()


def get_user_report(
    db: Session,
    user_id: uuid.UUID,
    report_id: uuid.UUID,
):
    statement = (
        select(SkillGapReport)
        .options(
            selectinload(SkillGapReport.items).selectinload(
                SkillGapItem.skill
            )
        )
        .where(
            SkillGapReport.id == report_id,
            SkillGapReport.user_id == user_id,
        )
    )

    return db.scalar(statement)
