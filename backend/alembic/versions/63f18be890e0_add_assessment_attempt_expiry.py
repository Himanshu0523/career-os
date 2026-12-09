
"""add assessment attempt expiry

Revision ID: 63f18be890e0
Revises: 47f883a8b4ff
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "63f18be890e0"
down_revision: Union[str, Sequence[str], None] = "47f883a8b4ff"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add the column temporarily as nullable.
    op.add_column(
        "assessment_attempts",
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
    )

    # 2. Calculate expiry for existing attempts.
    op.execute(
        """
        UPDATE assessment_attempts
        SET expires_at = assessment_attempts.started_at
            + (assessments.duration_minutes * INTERVAL '1 minute')
        FROM assessments
        WHERE assessment_attempts.assessment_id = assessments.id
        """
    )

    # 3. Require expiry for all future attempts.
    op.alter_column(
        "assessment_attempts",
        "expires_at",
        existing_type=sa.DateTime(timezone=True),
        nullable=False,
    )


def downgrade() -> None:
    op.drop_column("assessment_attempts", "expires_at")
