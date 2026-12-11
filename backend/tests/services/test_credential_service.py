import uuid
from datetime import datetime, timezone
from types import SimpleNamespace

from app.services.credential_service import (
    compute_credential_signature,
    generate_credential_code,
    verify_credential_integrity,
)


def make_credential(**overrides):
    issued_at = datetime(2026, 12, 10, 12, 0, 0, tzinfo=timezone.utc).replace(
        microsecond=0
    )
    credential = SimpleNamespace(
        id=uuid.uuid4(),
        user_id=uuid.uuid4(),
        credential_code="COS-2026-ABC123",
        skill_name="System Design",
        evidence_tier="execution",
        verified_score=90,
        integrity_flag="clean",
        signature_hex="",
        issued_at=issued_at,
        revoked_at=None,
    )
    credential.signature_hex = compute_credential_signature(
        credential_code=credential.credential_code,
        user_id=credential.user_id,
        skill_name=credential.skill_name,
        evidence_tier=credential.evidence_tier,
        verified_score=credential.verified_score,
        issued_iso=issued_at.strftime("%Y-%m-%dT%H:%M:%SZ"),
    )
    for key, value in overrides.items():
        setattr(credential, key, value)
    return credential


def test_credential_signature_verifies_and_detects_tampering():
    credential = make_credential()
    assert verify_credential_integrity(credential) is True

    credential.verified_score = 100
    assert verify_credential_integrity(credential) is False


def test_revoked_credential_is_invalid():
    credential = make_credential(revoked_at=datetime.now(timezone.utc))
    assert verify_credential_integrity(credential) is False


def test_generated_credential_codes_are_unique_and_lookalike():
    current_year = datetime.now(timezone.utc).year
    codes = {generate_credential_code() for _ in range(50)}
    assert len(codes) == 50
    assert all(
        code.startswith(f"COS-{current_year}-") and len(code) == 15
        for code in codes
    )