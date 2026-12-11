from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.system_design import SystemDesignPrompt


SYSTEM_DESIGN_PROMPTS = [
    {
        "title": "High-Throughput Notification Fanout Service",
        "skill_name": "System Design",
        "difficulty": "Advanced",
        "scale_targets": {
            "qps": "50k events/sec",
            "p99_latency": "< 250ms ingest",
            "channels": "Email, Push, Webhook",
            "availability": "99.99%",
        },
        "requirements": (
            "Ingest event triggers from microservices, deduplicate retries safely via "
            "idempotency keys, fan out across Email, Push, and Webhook workers with "
            "rate limits per provider, and isolate poison-pill payloads in a "
            "Dead-Letter Queue (DLQ) without blocking healthy traffic."
        ),
        "must_cover_components": [
            "Idempotency Key (Redis)",
            "Partitioned Queue (BullMQ / Kafka)",
            "Rate Limiter",
            "Dead-Letter Queue",
            "Exponential Backoff",
        ],
        "reference_architecture": (
            "API Gateway -> Auth & Idempotency check (Redis SET NX) -> Partitioned "
            "Queue per channel -> Dedicated Channel Workers with per-provider "
            "token-bucket rate limiters -> Exponential backoff retries -> "
            "Dead-Letter Queue + alerting on DLQ depth."
        ),
    },
    {
        "title": "Real-Time 1v1 Coding Arena & Sandbox Runner",
        "skill_name": "System Design",
        "difficulty": "Advanced",
        "scale_targets": {
            "concurrent_matches": "5,000 active rooms",
            "sync_latency": "< 100ms",
            "sandbox_timeout": "5s hard cap",
            "consistency": "Atomic verdict",
        },
        "requirements": (
            "Synchronize live match state and keystroke/cursor updates between two "
            "competitors, enqueue untrusted code submissions into isolated sandboxes, "
            "prevent double-submission races when a match timer expires, and persist "
            "final ratings and match history."
        ),
        "must_cover_components": [
            "WebSocket / Pub-Sub Fanout",
            "Job Queue (BullMQ / Redis)",
            "Sandboxed Execution",
            "Row-Level Lock / Idempotent Verdict",
            "PostgreSQL Persistence",
        ],
        "reference_architecture": (
            "WebSocket Gateway + Redis Pub/Sub for room state -> Submission API "
            "enqueues job to worker pool -> Isolated sandbox executes test cases "
            "-> Transactional DB update with row lock records first valid "
            "win/verdict and broadcasts result to both clients."
        ),
    },
]


def seed_system_design_prompts(db: Session) -> int:
    added = 0
    for item in SYSTEM_DESIGN_PROMPTS:
        exists = db.execute(
            select(SystemDesignPrompt).where(
                SystemDesignPrompt.title == item["title"]
            )
        ).scalar_one_or_none()
        if exists is None:
            db.add(SystemDesignPrompt(**item))
            added += 1
    if added:
        db.commit()
    return added