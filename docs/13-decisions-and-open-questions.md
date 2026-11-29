# 13 — Decisions and Open Questions

## 1. Confirmed product decisions

| Decision | Selected value |
|---|---|
| Product | AI-Powered Career Development Platform |
| Working name | CareerOS |
| Audience | All technology students |
| Scope | Balanced MVP |
| Frontend | React + Vite |
| Backend | Python + FastAPI |
| Database | PostgreSQL |
| Architecture | Modular monolith |
| Product cycle | Assess → Analyse → Plan → Build → Measure → Adapt |

## 2. Recommended, but not yet locked

| Topic | Recommendation | Why |
|---|---|---|
| ORM | SQLAlchemy | Mature relational ORM |
| Migrations | Alembic | Versioned schema changes |
| AI provider | Provider adapter with Groq or Ollama implementation | Avoid provider lock-in |
| Validation | Pydantic | Strict structured outputs |
| Server state | TanStack Query | Cache and mutation handling |
| Forms | React Hook Form + Zod | Form validation |
| Auth | Short-lived access token + secure refresh strategy | Reduce token exposure |
| Deployment | Static frontend + FastAPI host + managed PostgreSQL | Simple MVP operations |

## 3. Open questions to settle before implementation

1. **JavaScript or TypeScript:** The earlier product direction selected React, but did not explicitly settle the language. Choose one before scaffolding.
2. **AI provider:** Confirm available provider, model ID, rate limits, context length and structured-output behaviour.
3. **Authentication method:** Email/password only for MVP, or Google OAuth as well?
4. **Assessment scope:** Start with MCQs only, or include conceptual answer evaluation?
5. **Career catalog size:** Start with 6–8 carefully defined technology roles or a broader list?
6. **Roadmap duration:** Allow user-defined duration with sensible limits.
7. **Evidence model:** Support notes and URLs in MVP, or only task status initially?
8. **Deployment provider:** Select based on current free-tier limits and Python/PostgreSQL support.
9. **Team workflow:** Confirm contributors, branch strategy and review responsibilities.

## 4. Architecture decision records

### ADR-001 — Modular monolith

**Status:** Accepted

**Decision:** Use one FastAPI backend with modules and clear service/repository boundaries.

**Reason:** Faster and simpler for hackathon delivery while retaining maintainability.

### ADR-002 — PostgreSQL

**Status:** Accepted

**Decision:** Use PostgreSQL for primary persistence.

**Reason:** Career, skill, assessment, roadmap and progress data have relational integrity and query needs.

### ADR-003 — Hybrid AI

**Status:** Accepted

**Decision:** Use deterministic logic for scoring and calculations; LLM for explanations and structured plans.

**Reason:** Numeric and permission-sensitive behaviour must be predictable and testable.

### ADR-004 — Curated catalog before RAG

**Status:** Accepted for MVP

**Decision:** Use relational career, skill and project catalogs. Do not introduce a vector database until a real retrieval requirement exists.

**Reason:** Smaller scope, easier validation and more grounded recommendations.

### ADR-005 — Roadmap versioning

**Status:** Accepted

**Decision:** Regeneration creates a new roadmap version and preserves completed history.

**Reason:** Avoid losing student work or rewriting history.

## 5. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Generic AI output | Ground prompts in catalog and student facts |
| Invalid JSON | Pydantic validation and bounded retry |
| AI provider outage | Clear failure state and retry |
| Incorrect skill score | Deterministic scoring and evidence labels |
| Roadmap exceeds available time | Capacity validation |
| User data leakage | Authenticated ownership checks |
| Too many features | Prioritise one complete vertical slice |
| Unreliable demo | Seeded demo profile and rehearsed flow |
| Public repository leaks secrets | Secret scan and `.env` ignore rules |

## 6. Product boundaries

CareerOS provides guidance and structured learning recommendations. It does not:
- Guarantee employment or placement.
- Claim a student is industry-ready based on a single assessment.
- Treat self-reported skills as verified expertise.
- Invent job-market facts without a trusted data source.
- Automatically certify project quality without evidence or review.
