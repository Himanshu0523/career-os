import uuid
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.assessment_attempt import AssessmentAttempt
from app.models.user import User
from app.services.integrity_service import ingest_telemetry


router = APIRouter(
    prefix="/assessments/attempts",
    tags=["Exam Integrity"],
)

IntegrityEventType = Literal[
    "tab_hidden",
    "window_blur",
    "paste_detected",
    "fullscreen_exit",
]


class IntegrityEventItem(BaseModel):
    event_type: IntegrityEventType
    question_index: Optional[int] = None
    meta: dict = Field(default_factory=dict)


class TelemetryBatchRequest(BaseModel):
    events: list[IntegrityEventItem] = Field(min_length=1, max_length=25)


@router.post("/{attempt_id}/telemetry")
def ingest_attempt_telemetry(
    attempt_id: uuid.UUID,
    payload: TelemetryBatchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempt = (
        db.query(AssessmentAttempt)
        .filter(
            AssessmentAttempt.id == attempt_id,
            AssessmentAttempt.user_id == current_user.id,
        )
        .first()
    )
    if not attempt:
        raise HTTPException(status_code=404, detail="Assessment attempt not found")

    # Stop recording once the attempt has been finalized.
    if attempt.status != "in_progress":
        return {
            "recorded": 0,
            "integrity_score": attempt.integrity_score,
            "integrity_flag": attempt.integrity_flag,
        }

    summary = ingest_telemetry(db, attempt, [item.model_dump() for item in payload.events])
    db.commit()

    return {
        "recorded": len(payload.events),
        **summary,
    }