"""add assessment integrity scoring and telemetry events

Revision ID: a1b2c3d4e5f6
Revises: 63f18be890e0
Create Date: 2026-12-10 21:20:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID


revision: str = "a1b2c3d4e5f6"
down_revision: Union[str, Sequence[str], None] = "63f18be890e0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "assessment_attempts",
        sa.Column(
            "integrity_score",
            sa.Integer(),
            nullable=False,
            server_default="100",
        ),
    )
    op.add_column(
        "assessment_attempts",
        sa.Column(
            "integrity_flag",
            sa.String(length=16),
            nullable=False,
            server_default="clean",
        ),
    )

    op.create_table(
        "assessment_integrity_events",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "attempt_id",
            UUID(as_uuid=True),
            sa.ForeignKey("assessment_attempts.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "user_id",
            UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("event_type", sa.String(length=32), nullable=False),
        sa.Column("question_index", sa.Integer(), nullable=True),
        sa.Column(
            "meta",
            sa.JSON(),
            nullable=False,
            server_default=sa.text("'{}'::jsonb"),
        ),
        sa.Column(
            "occurred_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
    )
    op.create_index(
        "ix_integrity_events_attempt_id",
        "assessment_integrity_events",
        ["attempt_id"],
    )
    op.create_index(
        "ix_integrity_events_user_id",
        "assessment_integrity_events",
        ["user_id"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_integrity_events_user_id",
        table_name="assessment_integrity_events",
    )
    op.drop_index(
        "ix_integrity_events_attempt_id",
        table_name="assessment_integrity_events",
    )
    op.drop_table("assessment_integrity_events")

    op.drop_column("assessment_attempts", "integrity_flag")
    op.drop_column("assessment_attempts", "integrity_score")