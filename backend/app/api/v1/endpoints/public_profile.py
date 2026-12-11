from html import escape
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.credential import VerifiedCredential
from app.models.skill import Skill
from app.models.user import User
from app.models.user_skill import UserSkill
from app.services.credential_service import (
    build_linkedin_cert_url,
    verify_credential_integrity,
)


router = APIRouter(tags=["Public Profiles"])


class PublicProfileRequest(BaseModel):
    is_public_profile: bool


TIER_LABELS = {
    "defended": ("Tier 4 Defended", "#059669"),
    "execution": ("Tier 3 Execution", "#2563EB"),
    "knowledge": ("Tier 2 Verified", "#7C3AED"),
    "claimed": ("Tier 1 Claimed", "#D97706"),
}


def _badge_svg(left_text: str, right_text: str, right_bg: str) -> str:
    left_w = max(115, len(left_text) * 7 + 18)
    right_w = max(130, len(right_text) * 7 + 20)
    total_w = left_w + right_w

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{total_w}" height="28" role="img" aria-label="{escape(left_text)}: {escape(right_text)}">
  <linearGradient id="bg" x2="0" y2="100%">
    <stop offset="0" stop-color="#fff" stop-opacity=".12"/>
    <stop offset="1" stop-opacity=".12"/>
  </linearGradient>
  <clipPath id="r"><rect width="{total_w}" height="28" rx="6" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="{left_w}" height="28" fill="#1E1B4B"/>
    <rect x="{left_w}" width="{right_w}" height="28" fill="{right_bg}"/>
    <rect width="{total_w}" height="28" fill="url(#bg)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11" font-weight="600">
    <text x="{left_w / 2}" y="18">{escape(left_text)}</text>
    <text x="{left_w + right_w / 2}" y="18">{escape(right_text)}</text>
  </g>
</svg>"""


@router.get("/u/{identifier}/badge.svg")
def get_github_readme_badge(
    identifier: str,
    db: Session = Depends(get_db),
):
    user = (
        db.execute(select(User).where(User.email.ilike(identifier.strip())))
        .scalars()
        .first()
    )

    if not user or not user.is_public_profile:
        return Response(
            content=_badge_svg("CareerOS", "Private Profile", "#64748B"),
            media_type="image/svg+xml",
            headers={"Cache-Control": "public, max-age=900"},
        )

    rows = db.execute(
        select(UserSkill, Skill)
        .join(Skill, Skill.id == UserSkill.skill_id)
        .where(UserSkill.user_id == user.id)
    ).all()

    scores = [float(user_skill.assessment_score or 0) for user_skill, _ in rows]
    if not scores:
        return Response(
            content=_badge_svg("CareerOS", "In Progress", "#475569"),
            media_type="image/svg+xml",
            headers={"Cache-Control": "public, max-age=900"},
        )

    average = round(sum(scores) / len(scores))
    highest = max(scores)
    if highest >= 95:
        tier_key = "defended"
    elif highest >= 75:
        tier_key = "execution"
    elif highest >= 50:
        tier_key = "knowledge"
    else:
        tier_key = "claimed"

    tier_label, right_bg = TIER_LABELS.get(tier_key, ("In Progress", "#475569"))
    right_text = f"{tier_label} • {average}%"

    return Response(
        content=_badge_svg("CareerOS Verified", right_text, right_bg),
        media_type="image/svg+xml",
        headers={"Cache-Control": "public, max-age=900"},
    )


@router.get("/verify/{credential_code}")
def verify_public_credential(
    credential_code: str,
    db: Session = Depends(get_db),
):
    credential = (
        db.query(VerifiedCredential)
        .filter(VerifiedCredential.credential_code == credential_code.strip().upper())
        .first()
    )
    if not credential:
        raise HTTPException(status_code=404, detail="Credential not found")

    holder = db.get(User, credential.user_id)
    is_authentic = verify_credential_integrity(credential)

    return {
        "valid": is_authentic,
        "revoked": credential.revoked_at is not None,
        "credential_code": credential.credential_code,
        "holder_name": holder.full_name if holder else "Verified Candidate",
        "holder_username": holder.email.split("@")[0] if holder else None,
        "skill_name": credential.skill_name,
        "evidence_tier": credential.evidence_tier,
        "verified_score": credential.verified_score,
        "integrity_flag": credential.integrity_flag,
        "signature_fingerprint": credential.signature_hex[:24],
        "issued_at": credential.issued_at,
        "linkedin_add_url": build_linkedin_cert_url(credential),
    }


@router.patch("/profile/public")
def update_public_profile(
    payload: PublicProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    current_user.is_public_profile = payload.is_public_profile
    db.commit()
    db.refresh(current_user)

    return {
        "is_public_profile": current_user.is_public_profile,
        "badge_path": f"/u/{current_user.email}/badge.svg",
    }