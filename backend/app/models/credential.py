import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class VerifiedCredential(Base):
    __tablename__ = "verified_credentials"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    credential_code: Mapped[str] = mapped_column(
        String(32), nullable=False, unique=True, index=True
    )

    skill_name: Mapped[str] = mapped_column(String(100), nullable=False)
    evidence_tier: Mapped[str] = mapped_column(
        String(32), nullable=False, default="execution"
    )
    verified_score: Mapped[int] = mapped_column(default=0, nullable=False)
    integrity_flag: Mapped[str] = mapped_column(
        String(16), nullable=False, default="clean"
    )
    signature_hex: Mapped[str] = mapped_column(String(128), nullable=False)

    issued_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    revoked_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )