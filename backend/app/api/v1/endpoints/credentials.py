import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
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
    compute_credential_signature,
    generate_credential_code,
)


router = APIRouter(prefix="/credentials", tags=["Verified Credentials"])


class IssueCredentialRequest(BaseModel):
    skill_name: str = Field(min_length=1, max_length=100)


def _credential_payload(credential: VerifiedCredential, user: User) -> dict:
    return {
        "credential_code": credential.credential_code,
        "skill_name": credential.skill_name,
        "evidence_tier": credential.evidence_tier,
        "verified_score": credential.verified_score,
        "integrity_flag": credential.integrity_flag,
        "issued_at": credential.issued_at,
        "linkedin_add_url": build_linkedin_cert_url(credential),
        "verify_path": f"/verify/{credential.credential_code}",
        "badge_path": f"/u/{user.email}/badge.svg",
    }


@router.post("/issue")
def issue_credential(
    payload: IssueCredentialRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    row = db.execute(
        select(UserSkill, Skill)
        .join(Skill, Skill.id == UserSkill.skill_id)
        .where(
            UserSkill.user_id == current_user.id,
            Skill.name.ilike(payload.skill_name.strip()),
        )
    ).first()
    if not row:
        raise HTTPException(
            status_code=404,
            detail="Assessed skill not found. Complete a skill assessment first.",
        )

    user_skill, skill = row
    score = float(user_skill.assessment_score or 0)
    if score < 75:
        raise HTTPException(
            status_code=400,
            detail="Skill must be assessed at 75% or higher before issuing a credential.",
        )

    existing = (
        db.query(VerifiedCredential)
        .filter(
            VerifiedCredential.user_id == current_user.id,
            VerifiedCredential.skill_name.ilike(skill.name),
            VerifiedCredential.revoked_at.is_(None),
        )
        .first()
    )
    if existing:
        return {**_credential_payload(existing, current_user), "status": "existing"}

    issued_at = datetime.now(timezone.utc).replace(microsecond=0)
    evidence_tier = "defended" if score >= 90 else "execution"
    code = generate_credential_code()
    signature = compute_credential_signature(
        credential_code=code,
        user_id=current_user.id,
        skill_name=skill.name,
        evidence_tier=evidence_tier,
        verified_score=int(score),
        issued_iso=issued_at.strftime("%Y-%m-%dT%H:%M:%SZ"),
    )

    credential = VerifiedCredential(
        user_id=current_user.id,
        credential_code=code,
        skill_name=skill.name,
        evidence_tier=evidence_tier,
        verified_score=int(score),
        integrity_flag="clean",
        signature_hex=signature,
        issued_at=issued_at,
    )
    db.add(credential)
    db.commit()
    db.refresh(credential)

    return {**_credential_payload(credential, current_user), "status": "issued"}


@router.get("/me")
def list_my_credentials(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    credentials = (
        db.query(VerifiedCredential)
        .filter(
            VerifiedCredential.user_id == current_user.id,
            VerifiedCredential.revoked_at.is_(None),
        )
        .order_by(VerifiedCredential.issued_at.desc())
        .all()
    )
    return [_credential_payload(credential, current_user) for credential in credentials]