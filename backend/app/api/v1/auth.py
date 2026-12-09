from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.models.user import User

from app.core.config import settings
from app.core.database import get_db
from app.schemas.auth import TokenResponse, UserLogin, UserRegister, UserResponse
from app.services.auth_service import (
    EmailAlreadyRegisteredError,
    InactiveUserError,
    InvalidCredentialsError,
    authenticate_user,
    register_user,
)
from app.services.token_service import (
    create_session,
    revoke_refresh_session,
    rotate_refresh_session,
)




router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    user_data: UserRegister,
    db: Session = Depends(get_db),
):
    try:
        return register_user(db, user_data)

    except EmailAlreadyRegisteredError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc



@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    login_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db),
):
    try:
        user = authenticate_user(db, login_data)

        access_token, refresh_token = create_session(
            db,
            user.id,
        )

        db.commit()

        response.set_cookie(
            key="careeros_refresh",
            value=refresh_token,
            httponly=True,
            secure=settings.COOKIE_SECURE,
            samesite=settings.COOKIE_SAMESITE,
            domain=settings.COOKIE_DOMAIN,
            max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
            path="/api/v1/auth",
        )

        return {
            "access_token": access_token,
            "token_type": "bearer",
        }

    except InvalidCredentialsError as exc:
        db.rollback()
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        ) from exc

    except InactiveUserError as exc:
        db.rollback()
        raise HTTPException(
            status_code=403,
            detail="This account is inactive",
        ) from exc


@router.post("/refresh", response_model=TokenResponse)
def refresh_tokens(
    response: Response,
    db: Session = Depends(get_db),
    refresh_token: str | None = Cookie(
        default=None,
        alias="careeros_refresh",
    ),
):
    if not refresh_token:
        raise HTTPException(
            status_code=401,
            detail="Refresh token missing",
        )

    try:
        _, access_token, new_refresh_token = (
            rotate_refresh_session(db, refresh_token)
        )

        response.set_cookie(
            key="careeros_refresh",
            value=new_refresh_token,
            httponly=True,
            secure=settings.COOKIE_SECURE,
            samesite=settings.COOKIE_SAMESITE,
            domain=settings.COOKIE_DOMAIN,
            max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
            path="/api/v1/auth",
        )

        return {
            "access_token": access_token,
            "token_type": "bearer",
        }

    except ValueError as exc:
        db.rollback()
        response.delete_cookie(
            key="careeros_refresh",
            domain=settings.COOKIE_DOMAIN,
            path="/api/v1/auth",
        )
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired refresh token",
        ) from exc


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    db: Session = Depends(get_db),
    refresh_token: str | None = Cookie(
        default=None,
        alias="careeros_refresh",
    ),
):
    revoke_refresh_session(db, refresh_token)
    response.delete_cookie(
        key="careeros_refresh",
        domain=settings.COOKIE_DOMAIN,
        path="/api/v1/auth",
    )


@router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user
