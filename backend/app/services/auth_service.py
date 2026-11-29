
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.repositories.user_repository import (
    create_user,
    get_user_by_email,
)
from app.core.security import verify_password
from app.schemas.auth import UserLogin
from app.schemas.auth import UserRegister


class EmailAlreadyRegisteredError(Exception):
    pass


def register_user(
    db: Session,
    user_data: UserRegister,
):
    existing_user = get_user_by_email(
        db,
        user_data.email,
    )

    if existing_user:
        raise EmailAlreadyRegisteredError(
            "An account with this email already exists"
        )

    hashed_password = hash_password(
        user_data.password
    )

    try:
        user = create_user(
            db=db,
            full_name=user_data.full_name,
            email=user_data.email,
            password_hash=hashed_password,
        )

        db.commit()
        db.refresh(user)

        return user

    except IntegrityError:
        db.rollback()

        raise EmailAlreadyRegisteredError(
            "An account with this email already exists"
        )



class InvalidCredentialsError(Exception):
    pass


class InactiveUserError(Exception):
    pass


def authenticate_user(
    db: Session,
    login_data: UserLogin,
):
    user = get_user_by_email(
        db,
        login_data.email,
    )

    if not user or not user.password_hash:
        raise InvalidCredentialsError(
            "Invalid email or password"
        )

    if not verify_password(
        login_data.password,
        user.password_hash,
    ):
        raise InvalidCredentialsError(
            "Invalid email or password"
        )

    if not user.is_active:
        raise InactiveUserError(
            "This account is inactive"
        )

    return user
