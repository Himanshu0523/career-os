"""add system design prompts/submissions, verified credentials, public profile flag

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-12-10 21:45:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID


revision: str = "b2c3d4e5f6a7"
down_revision: Union[str, Sequence[str], None] = "a1b2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "is_public_profile",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )

    op.create_table(
        "system_design_prompts",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("skill_name", sa.String(length=100), nullable=False),
        sa.Column("difficulty", sa.String(length=32), nullable=False),
        sa.Column("scale_targets", sa.JSON(), nullable=False),
        sa.Column("requirements", sa.Text(), nullable=False),
        sa.Column("must_cover_components", sa.JSON(), nullable=False),
        sa.Column("reference_architecture", sa.Text(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
    )

    op.create_table(
        "system_design_submissions",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "user_id",
            UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "prompt_id",
            UUID(as_uuid=True),
            sa.ForeignKey("system_design_prompts.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("mermaid_diagram", sa.Text(), nullable=False),
        sa.Column("architecture_notes", sa.Text(), nullable=False),
        sa.Column("rubric_scores", sa.JSON(), nullable=False),
        sa.Column("overall_score", sa.Integer(), nullable=False),
        sa.Column("passed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("ai_feedback", sa.JSON(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
    )
    op.create_index(
        "ix_system_design_submissions_user_id",
        "system_design_submissions",
        ["user_id"],
    )
    op.create_index(
        "ix_system_design_submissions_prompt_id",
        "system_design_submissions",
        ["prompt_id"],
    )

    op.create_table(
        "verified_credentials",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "user_id",
            UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("credential_code", sa.String(length=32), nullable=False),
        sa.Column("skill_name", sa.String(length=100), nullable=False),
        sa.Column("evidence_tier", sa.String(length=32), nullable=False),
        sa.Column("verified_score", sa.Integer(), nullable=False),
        sa.Column("integrity_flag", sa.String(length=16), nullable=False),
        sa.Column("signature_hex", sa.String(length=128), nullable=False),
        sa.Column(
            "issued_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index(
        "ix_verified_credentials_user_id",
        "verified_credentials",
        ["user_id"],
    )
    op.create_index(
        "ix_verified_credentials_credential_code",
        "verified_credentials",
        ["credential_code"],
        unique=True,
    )


def downgrade() -> None:
    op.drop_index(
        "ix_verified_credentials_credential_code",
        table_name="verified_credentials",
    )
    op.drop_index("ix_verified_credentials_user_id", table_name="verified_credentials")
    op.drop_table("verified_credentials")

    op.drop_index(
        "ix_system_design_submissions_prompt_id",
        table_name="system_design_submissions",
    )
    op.drop_index(
        "ix_system_design_submissions_user_id",
        table_name="system_design_submissions",
    )
    op.drop_table("system_design_submissions")
    op.drop_table("system_design_prompts")

    op.drop_column("users", "is_public_profile")