# 09 — Backend Architecture

## 1. Stack

- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic
- PostgreSQL
- pytest
- Optional Redis only when justified

## 2. Suggested structure

```text
backend/
├── app/
│   ├── main.py
│   ├── core/
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── security.py
│   │   ├── dependencies.py
│   │   └── logging.py
│   ├── api/
│   │   └── v1/
│   │       ├── router.py
│   │       ├── auth.py
│   │       ├── profiles.py
│   │       ├── careers.py
│   │       ├── assessments.py
│   │       ├── skill_analysis.py
│   │       ├── roadmaps.py
│   │       ├── projects.py
│   │       └── progress.py
│   ├── models/
│   ├── schemas/
│   ├── repositories/
│   ├── services/
│   ├── ai/
│   │   ├── providers/
│   │   ├── prompts/
│   │   ├── schemas/
│   │   ├── engines/
│   │   └── orchestrator.py
│   └── seed/
├── migrations/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── api/
├── .env.example
└── requirements.txt
```

## 3. Layer responsibilities

### Router
- Defines endpoint and HTTP method.
- Parses request schema.
- Gets authenticated user.
- Calls service.
- Maps domain errors to HTTP responses.

### Service
- Implements business use case.
- Coordinates repositories and domain engines.
- Enforces business rules.
- Starts transactions where needed.

### Repository
- Encapsulates SQLAlchemy queries.
- Applies ownership filters.
- Does not contain prompt logic.

### Model
- Defines database mapping and relationships.

### Schema
- Defines request, response and internal validated data structures.

### AI service
- Builds prompt input from trusted application data.
- Calls provider adapter.
- Validates structured result.
- Returns domain-level output or recoverable error.

## 4. Dependency injection

Use FastAPI dependencies for:
- Database session
- Current authenticated user
- Services/repositories where useful
- Configuration

Avoid creating a new database engine or session for every query. Use a controlled session lifecycle per request or unit of work.

## 5. Configuration

Use Pydantic Settings or equivalent environment-based configuration.

Example `.env.example`:

```env
APP_NAME=CareerOS API
APP_ENV=development
API_V1_PREFIX=/api/v1
SECRET_KEY=replace-with-a-long-random-secret
ACCESS_TOKEN_EXPIRE_MINUTES=15
DATABASE_URL=postgresql+psycopg://postgres:password@localhost:5432/careeros
AI_PROVIDER=groq
GROQ_API_KEY=
AI_MODEL=
FRONTEND_ORIGIN=http://localhost:5173
```

Never commit actual secrets. The example values are placeholders.

## 6. Initial dependencies

```text
fastapi
uvicorn[standard]
pydantic
pydantic-settings
sqlalchemy
psycopg[binary]
alembic
python-jose
passlib
argon2-cffi
email-validator
httpx
pytest
pytest-asyncio
```

Add the selected AI provider SDK only after choosing the provider. Avoid adding packages that are not used.

## 7. Database lifecycle

- Create engine from configuration.
- Use session dependency.
- Keep transactions explicit for multi-step writes.
- Use Alembic for every schema change.
- Do not use `create_all()` as the production migration strategy.

## 8. Health endpoint

`GET /api/v1/health`

Example:

```json
{
  "status": "ok",
  "service": "careeros-api"
}
```

A separate readiness endpoint can check database connectivity. Avoid exposing internal secrets or infrastructure details.

## 9. Error handling

Define domain exceptions such as:
- `ResourceNotFound`
- `PermissionDenied`
- `InvalidState`
- `AIProviderUnavailable`
- `AIOutputInvalid`

Map them centrally to stable API error responses. Do not return raw stack traces to clients.

## 10. Logging and observability

Log:
- Request ID
- Route and status
- Duration
- AI provider/model and latency
- Generation success/failure

Do not log passwords, tokens, API keys or unnecessary personal information.
