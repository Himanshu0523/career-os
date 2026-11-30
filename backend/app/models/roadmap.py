
import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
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


class Roadmap(Base):
    __tablename__ = "roadmaps"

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
    )

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    duration_weeks: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    weekly_hours: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="active",
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    phases = relationship(
        "RoadmapPhase",
        back_populates="roadmap",
        cascade="all, delete-orphan",
        order_by="RoadmapPhase.sequence",
    )

    __table_args__ = (
        CheckConstraint("duration_weeks > 0", name="ck_roadmap_duration"),
        CheckConstraint("weekly_hours > 0", name="ck_roadmap_weekly_hours"),
        CheckConstraint(
            "status IN ('active', 'completed', 'archived')",
            name="ck_roadmap_status",
        ),
    )


class RoadmapPhase(Base):
    __tablename__ = "roadmap_phases"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    roadmap_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("roadmaps.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    sequence: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    duration_weeks: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    is_completed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    roadmap = relationship("Roadmap", back_populates="phases")

    tasks = relationship(
        "RoadmapTask",
        back_populates="phase",
        cascade="all, delete-orphan",
        order_by="RoadmapTask.sequence",
    )

    __table_args__ = (
        CheckConstraint("sequence > 0", name="ck_phase_sequence"),
        CheckConstraint("duration_weeks > 0", name="ck_phase_duration"),
    )


class RoadmapTask(Base):
    __tablename__ = "roadmap_tasks"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    phase_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("roadmap_phases.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    estimated_hours: Mapped[int] = mapped_column(
        Integer,
        default=2,
        nullable=False,
    )

    sequence: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    is_completed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    resource_url: Mapped[str | None] = mapped_column(
        String(1000),
        nullable=True,
    )

    phase = relationship("RoadmapPhase", back_populates="tasks")

    __table_args__ = (
        CheckConstraint("estimated_hours > 0", name="ck_task_hours"),
        CheckConstraint("sequence > 0", name="ck_task_sequence"),
    )
