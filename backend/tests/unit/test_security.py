
import jwt

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
)


def test_password_hash_is_argon2id():
    hashed = hash_password("CareerOS-StrongPassword-123")
    assert hashed.startswith("$argon2id$")


def test_password_verification_success():
    password = "CareerOS-StrongPassword-123"
    hashed = hash_password(password)

    assert verify_password(password, hashed) is True


def test_password_verification_failure():
    hashed = hash_password("CareerOS-StrongPassword-123")

    assert verify_password("WrongPassword-123", hashed) is False


def test_access_token_creation_and_decoding():
    from uuid import uuid4

    user_id = uuid4()
    token = create_access_token(user_id)
    payload = decode_access_token(token)

    assert payload["sub"] == str(user_id)
    assert payload["type"] == "access"


def test_invalid_access_token_rejected():
    try:
        decode_access_token("invalid.token.value")
        assert False, "Invalid token should be rejected"
    except jwt.InvalidTokenError:
        pass
