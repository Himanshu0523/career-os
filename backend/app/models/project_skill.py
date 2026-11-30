
import uuid

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    String,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class ProjectSkill(Base):
    __tablename__ = "project_skills"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    skill_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("skills.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    required_level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="beginner",
    )

    project = relationship(
        "Project",
        back_populates="skill_links",
    )

    skill = relationship("Skill")

    @property
    def skill_name(self):
        return self.skill.name


    __table_args__ = (
        UniqueConstraint(
            "project_id",
            "skill_id",
            name="uq_project_skill",
        ),
        CheckConstraint(
            "required_level IN ('beginner', 'intermediate', 'advanced')",
            name="ck_project_skills_required_level",
        ),
    )


