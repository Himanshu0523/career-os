
import uuid

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    slug: Mapped[str] = mapped_column(
        String(220),
        unique=True,
        nullable=False,
        index=True,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    difficulty: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="beginner",
    )

    estimated_hours: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=10,
    )

    objectives: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    expected_outcomes: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    portfolio_guidance: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    career_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("careers.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    is_active: Mapped[bool] = mapped_column(
        default=True,
        nullable=False,
    )

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    career = relationship("Career")

    skill_links = relationship(
        "ProjectSkill",
        back_populates="project",
        cascade="all, delete-orphan",
    )

    saved_projects = relationship(
        "SavedProject",
        back_populates="project",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        CheckConstraint(
            "difficulty IN ('beginner', 'intermediate', 'advanced')",
            name="ck_projects_difficulty",
        ),
        CheckConstraint(
            "estimated_hours > 0",
            name="ck_projects_estimated_hours",
        ),
    )


    @property
    def skills(self):
        return self.skill_links
