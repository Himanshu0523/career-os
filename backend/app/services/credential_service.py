import hashlib
import hmac
import json
import secrets
from datetime import datetime, timezone
from urllib.parse import urlencode

from app.core.config import settings


def _signing_secret() -> bytes:
    return settings.SECRET_KEY.get_secret_value().encode("utf-8")


def compute_credential_signature(
    credential_code: str,
    user_id,
    skill_name: str,
    evidence_tier: str,
    verified_score: int,
    issued_iso: str,
) -> str:
    canonical = json.dumps(
        {
            "code": credential_code,
            "uid": str(user_id),
            "skill": skill_name,
            "tier": evidence_tier,
            "score": verified_score,
            "issued_at": issued_iso,
        },
        sort_keys=True,
        separators=(",", ":"),
    ).encode("utf-8")
    return hmac.new(_signing_secret(), canonical, hashlib.sha256).hexdigest()


def verify_credential_integrity(credential) -> bool:
    if credential.revoked_at is not None:
        return False

    issued_iso = credential.issued_at.astimezone(timezone.utc).strftime(
        "%Y-%m-%dT%H:%M:%SZ"
    )
    expected = compute_credential_signature(
        credential_code=credential.credential_code,
        user_id=credential.user_id,
        skill_name=credential.skill_name,
        evidence_tier=credential.evidence_tier,
        verified_score=credential.verified_score,
        issued_iso=issued_iso,
    )
    return hmac.compare_digest(expected, credential.signature_hex)


def generate_credential_code() -> str:
    year = datetime.now(timezone.utc).year
    return f"COS-{year}-{secrets.token_hex(3).upper()}"


def build_linkedin_cert_url(credential, base_url: str | None = None) -> str:
    base = (base_url or settings.FRONTEND_URL).rstrip("/")
    verify_url = f"{base}/verify/{credential.credential_code}"
    tier_label = (
        "Tier 4 Defended"
        if credential.evidence_tier == "defended"
        else "Tier 3 Execution Verified"
    )
    params = urlencode(
        {
            "startTask": "CERTIFICATION_NAME",
            "name": f"CareerOS Verified {credential.skill_name} ({tier_label})",
            "organizationName": "CareerOS",
            "issueYear": credential.issued_at.year,
            "issueMonth": credential.issued_at.month,
            "certUrl": verify_url,
            "certId": credential.credential_code,
        }
    )
    return f"https://www.linkedin.com/profile/add?{params}"