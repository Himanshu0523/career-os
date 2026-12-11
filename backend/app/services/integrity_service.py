from collections import Counter

from app.models.assessment_attempt import AssessmentAttempt
from app.models.assessment_integrity import AssessmentIntegrityEvent


EVENT_PENALTIES = {
    "tab_hidden": 8,
    "window_blur": 4,
    "paste_detected": 15,
    "fullscreen_exit": 10,
}


def recompute_attempt_integrity(
    db,
    attempt: AssessmentAttempt,
) -> dict:
    events = (
        db.query(AssessmentIntegrityEvent)
        .filter(AssessmentIntegrityEvent.attempt_id == attempt.id)
        .all()
    )
    counts = Counter(event.event_type for event in events)
    penalty = sum(
        EVENT_PENALTIES.get(event.event_type, 5) for event in events
    )
    score = max(100 - penalty, 0)

    if score >= 85 and counts.get("paste_detected", 0) == 0:
        flag = "clean"
    elif score >= 65:
        flag = "review"
    else:
        flag = "flagged"

    attempt.integrity_score = score
    attempt.integrity_flag = flag

    return {
        "attempt_id": attempt.id,
        "integrity_score": score,
        "integrity_flag": flag,
        "total_events": len(events),
        "event_breakdown": dict(counts),
    }


def ingest_telemetry(
    db,
    attempt: AssessmentAttempt,
    events: list[dict],
) -> dict:
    for item in events:
        db.add(
            AssessmentIntegrityEvent(
                attempt_id=attempt.id,
                user_id=attempt.user_id,
                event_type=item["event_type"],
                question_index=item.get("question_index"),
                meta=item.get("meta") or {},
            )
        )

    # The app's SessionLocal uses autoflush=False, so flush before
    # recomputing against the newly inserted telemetry rows.
    db.flush()

    return recompute_attempt_integrity(db, attempt)