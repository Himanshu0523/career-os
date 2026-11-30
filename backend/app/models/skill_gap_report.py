import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.skill import Skill


class SkillGapReport(Base):
    __tablename__ = "skill_gap_reports"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    career_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("careers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    readiness_percentage: Mapped[float] = mapped_column(
        Numeric(5, 2),
        nullable=False,
    )

    total_required_skills: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    matched_skills: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    missing_skills: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    ai_overview: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    items = relationship(
        "SkillGapItem",
        back_populates="report",
        cascade="all, delete-orphan",
    )


class SkillGapItem(Base):
    __tablename__ = "skill_gap_items"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    report_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("skill_gap_reports.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    skill_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("skills.id", ondelete="CASCADE"),
        nullable=False,
    )

    current_level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    required_level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    gap_score: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    priority: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    is_required: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
    )

    recommendation: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    report = relationship(
        "SkillGapReport",
        back_populates="items",
    )

    skill = relationship("Skill")

    @property
    def skill_name(self) -> str:
        return self.skill.name