
from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token
from app.core.token_utils import (
    generate_refresh_token,
    hash_refresh_token,
)
from app.models.refresh_session import RefreshSession


def create_session(
    db: Session,
    user_id: UUID,
) -> tuple[str, str]:
    """Create an access token and persistent refresh session."""

    raw_refresh_token = generate_refresh_token()

    session = RefreshSession(
        user_id=user_id,
        token_hash=hash_refresh_token(raw_refresh_token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )

    db.add(session)
    db.flush()

    access_token = create_access_token(user_id)

    return access_token, raw_refresh_token


def rotate_refresh_session(
    db: Session,
    raw_token: str,
) -> tuple[UUID, str, str]:
    """Validate a refresh token and replace its session."""

    token_hash = hash_refresh_token(raw_token)

    old_session = db.scalar(
        select(RefreshSession)
        .where(RefreshSession.token_hash == token_hash)
        .with_for_update()
    )

    now = datetime.now(timezone.utc)

    if (
        old_session is None
        or old_session.revoked_at is not None
        or old_session.expires_at <= now
    ):
        raise ValueError("Invalid or expired refresh token")

    old_session.revoked_at = now

    new_access_token, new_refresh_token = create_session(
        db,
        old_session.user_id,
    )

    # Link the previous session to the new one.
    new_session = db.scalar(
        select(RefreshSession).where(
            RefreshSession.token_hash
            == hash_refresh_token(new_refresh_token)
        )
    )

    old_session.replaced_by_session_id = new_session.id

    db.commit()

    return (
        old_session.user_id,
        new_access_token,
        new_refresh_token,
    )


def revoke_refresh_session(
    db: Session,
    raw_token: str | None,
) -> None:
    """Revoke an existing refresh session if present."""

    if not raw_token:
        return

    token_hash = hash_refresh_token(raw_token)
    session = db.scalar(
        select(RefreshSession).where(
            RefreshSession.token_hash == token_hash,
            RefreshSession.revoked_at.is_(None),
        )
    )

    if session is None:
        return

    session.revoked_at = datetime.now(timezone.utc)
    db.commit()
