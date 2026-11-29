# 04 — System Architecture

## 1. Architecture decision

**Selected architecture: modular monolith.**

A single FastAPI application contains clearly separated modules. PostgreSQL is the primary data store. The React application communicates with the backend through versioned REST APIs. AI provider integrations are isolated behind an adapter interface.

### Why modular monolith?
- Appropriate for a time-limited MVP.
- Easier local development and deployment.
- Clear module boundaries.
- Easier integration testing.
- Avoids distributed-system overhead.
- Can be split into services later if scale and team ownership justify it.

## 2. High-level architecture

```mermaid
flowchart TB
    Student[Student] --> React[React + Vite Frontend]
    React --> API[FastAPI REST API]

    API --> Auth[Authentication]
    API --> Profile[Profile Module]
    API --> Career[Career Module]
    API --> Assessment[Assessment Module]
    API --> Gap[Skill Gap Module]
    API --> Roadmap[Roadmap Module]
    API --> Project[Project Module]
    API --> Progress[Progress Module]

    Auth --> DB[(PostgreSQL)]
    Profile --> DB
    Career --> DB
    Assessment --> DB
    Gap --> DB
    Roadmap --> DB
    Project --> DB
    Progress --> DB

    Career --> AI[AI Orchestration Layer]
    Gap --> AI
    Roadmap --> AI
    Project --> AI
    AI --> Rules[Structured Catalog and Rules]
    AI --> Provider[LLM Provider Adapter]
```

## 3. Main components

### Frontend
- React + Vite
- React Router
- TanStack Query for server state
- React Hook Form and Zod for forms
- Tailwind CSS
- Recharts for meaningful analytics
- Lucide React for icons

### Backend
- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic
- PostgreSQL
- pytest

### AI
- Provider adapter interface
- Prompt templates
- Pydantic output schemas
- Deterministic scoring engines
- AI orchestration service
- Generation audit records

### Optional infrastructure
- Redis for caching or background work if required
- Background task worker for long-running generation if synchronous requests become unreliable
- pgvector only if semantic retrieval is genuinely needed

## 4. Request flow

Example: generate a skill-gap report.

1. React sends `POST /api/v1/ai/skill-gap-analysis`.
2. FastAPI authenticates the student.
3. Service fetches the student's selected career goal.
4. Repository fetches current skill records and career requirements.
5. Deterministic engine calculates gaps and priorities.
6. AI service receives only the relevant structured facts.
7. Provider returns a structured explanation.
8. Pydantic validates the output.
9. Service combines validated explanation with deterministic values.
10. Repository persists the report.
11. API returns the report.

## 5. Architectural boundaries

- Routers handle HTTP, request parsing and response codes.
- Services implement business use cases.
- Repositories own database access.
- Models represent persistence.
- Schemas validate external and internal data.
- AI engines perform AI-related orchestration.
- Deterministic domain engines own calculations.
- Frontend must not calculate authoritative skill gaps or progress.

## 6. Suggested backend module boundaries

| Module | Owns |
|---|---|
| auth | Registration, login, token lifecycle |
| profiles | Student profile and self-reported skills |
| careers | Career catalog, career goals, recommendations |
| assessments | Questions, attempts, scoring |
| skills | Skill catalog, proficiency and evidence |
| skill_gap | Requirement comparison and gap reports |
| roadmaps | Roadmap generation, versions and tasks |
| projects | Project catalog and matching |
| progress | Task updates, evidence and aggregates |
| ai | Provider adapters, prompts, schemas and orchestration |

## 7. Deployment topology

MVP deployment can use:
- One static frontend hosting service
- One Python application hosting service
- One managed PostgreSQL database
- Hosted AI inference provider

Use environment variables for URLs and credentials. Do not commit `.env` files.

## 8. Architecture evolution

Do not introduce microservices in the hackathon MVP. Consider extracting a worker or AI service only when there is a measured need, such as long-running requests, independent scaling or separate ownership.
