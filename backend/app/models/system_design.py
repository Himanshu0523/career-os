import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, JSON, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class SystemDesignPrompt(Base):
    __tablename__ = "system_design_prompts"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    skill_name: Mapped[str] = mapped_column(
        String(100), nullable=False, default="System Design"
    )
    difficulty: Mapped[str] = mapped_column(
        String(32), nullable=False, default="Advanced"
    )
    scale_targets: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    requirements: Mapped[str] = mapped_column(Text, nullable=False)
    must_cover_components: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    reference_architecture: Mapped[str] = mapped_column(Text, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    submissions = relationship(
        "SystemDesignSubmission",
        back_populates="prompt",
        cascade="all, delete-orphan",
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )


class SystemDesignSubmission(Base):
    __tablename__ = "system_design_submissions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    prompt_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("system_design_prompts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    mermaid_diagram: Mapped[str] = mapped_column(Text, nullable=False)
    architecture_notes: Mapped[str] = mapped_column(Text, nullable=False)
    rubric_scores: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    overall_score: Mapped[int] = mapped_column(default=0, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    ai_feedback: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    prompt = relationship("SystemDesignPrompt", back_populates="submissions")