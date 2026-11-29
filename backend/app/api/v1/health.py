
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter(
    prefix="/health",
    tags=["Health"],
)


@router.get("/live")
def liveness_check():
    """Check whether the application process is running."""

    return {
        "status": "alive",
        "service": "CareerOS API",
    }


@router.get("/database")
def database_health(db: Session = Depends(get_db)):
    """Check whether PostgreSQL is reachable."""

    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected",
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "status": "unhealthy",
                "database": "disconnected",
            },
        )


@router.get("/ready")
def readiness_check(db: Session = Depends(get_db)):
    """Check whether application dependencies are ready."""

    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "ready",
            "service": "CareerOS API",
            "database": "connected",
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "status": "not_ready",
                "service": "CareerOS API",
            },
        )
