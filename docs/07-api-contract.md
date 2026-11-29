# 07 — API Contract

## 1. API conventions

Base path: `/api/v1`

- Use REST resource naming.
- Use JSON request and response bodies.
- Use UUIDs for resource IDs.
- Use UTC timestamps in ISO 8601 format.
- Require authentication for private student resources.
- Derive user identity from the authenticated principal.
- Use pagination for potentially large lists.
- Keep response schemas explicit and versioned.

## 2. Standard response examples

Success:

```json
{
  "data": {
    "id": "resource-uuid"
  }
}
```

Error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid fields.",
    "details": [
      {
        "field": "weekly_learning_hours",
        "message": "Must be greater than zero."
      }
    ],
    "request_id": "request-id"
  }
}
```

## 3. Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Refresh token |
| POST | `/auth/logout` | Logout/revoke refresh token |
| GET | `/auth/me` | Current authenticated user |

## 4. Profile

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/profiles/me` | Fetch profile |
| PUT | `/profiles/me` | Update profile |
| POST | `/profiles/onboarding` | Save onboarding |
| GET | `/profiles/me/skills` | List student skills |
| POST | `/profiles/me/skills` | Add/update self-reported skill |
| PATCH | `/profiles/me/skills/{skill_id}` | Update skill record |

## 5. Career catalog and goals

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/careers` | List/search careers |
| GET | `/careers/{career_id}` | Career details |
| GET | `/careers/{career_id}/skills` | Required skills |
| POST | `/careers/recommendations` | Recommend careers |
| GET | `/career-goals` | List student's goals |
| POST | `/career-goals` | Select goal |
| PATCH | `/career-goals/{goal_id}` | Update goal status |

## 6. Assessments

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/assessments` | Start attempt |
| GET | `/assessments/{attempt_id}/questions` | Get safe question payload |
| POST | `/assessments/{attempt_id}/submit` | Submit answers |
| GET | `/assessments/{attempt_id}/result` | Get result |
| GET | `/assessments/history` | List attempts |

Question responses must never include correct answers or protected scoring data.

## 7. AI and skill-gap endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/ai/career-analysis` | Career recommendations/explanations |
| POST | `/ai/skill-gap-analysis` | Calculate and explain gaps |
| POST | `/ai/roadmaps/generate` | Generate roadmap |
| POST | `/ai/roadmaps/{roadmap_id}/adapt` | Adapt upcoming tasks |
| POST | `/ai/projects/recommend` | Recommend catalog projects |

For long-running generation, consider returning `202 Accepted` with a generation ID and a status endpoint. For a short MVP request, synchronous responses may be sufficient if provider timeouts are controlled.

## 8. Roadmaps

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/roadmaps` | List roadmaps |
| GET | `/roadmaps/{roadmap_id}` | Roadmap details |
| GET | `/roadmaps/{roadmap_id}/progress` | Roadmap progress |
| PATCH | `/roadmaps/{roadmap_id}/tasks/{task_id}` | Update task status |

## 9. Projects

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/projects` | Browse projects |
| GET | `/projects/{project_id}` | Project details |
| POST | `/projects/{project_id}/select` | Add project to student |
| GET | `/my-projects` | Student's projects |
| PATCH | `/my-projects/{user_project_id}` | Update project status/links |

## 10. Progress

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/progress/dashboard` | Dashboard aggregates |
| GET | `/progress/skills` | Skill progress |
| GET | `/progress/activity` | Recent activity |
| POST | `/progress/evidence` | Submit evidence |

## 11. Example request payloads

### Onboarding

```json
{
  "degree": "B.Tech",
  "field_of_study": "Computer Science",
  "study_year": 3,
  "experience_level": "intermediate",
  "interests": ["backend", "artificial-intelligence"],
  "weekly_learning_hours": 10,
  "target_timeline_weeks": 8,
  "career_goal_status": "exploring"
}
```

### Skill-gap analysis

```json
{
  "career_id": "career-uuid",
  "include_explanation": true
}
```

The backend fetches the student's skills itself. Do not accept a client-provided skill list as authoritative for a saved report.

### Roadmap generation

```json
{
  "career_goal_id": "goal-uuid",
  "weekly_hours": 10,
  "duration_weeks": 8
}
```

### Task progress update

```json
{
  "status": "completed",
  "notes": "Implemented and tested the endpoint.",
  "evidence_url": "https://example.com/my-evidence"
}
```

Validate evidence URLs and ownership. The example URL is illustrative.

## 12. HTTP status conventions

- `200` successful read/update
- `201` resource created
- `202` asynchronous generation accepted
- `204` successful operation with no body
- `400` invalid business request
- `401` unauthenticated
- `403` authenticated but not allowed
- `404` resource not found
- `409` conflicting state
- `422` schema validation failure
- `429` rate limit
- `502` upstream AI provider failure
- `503` service temporarily unavailable

## 13. API implementation rules

- Validate request and response bodies with Pydantic.
- Apply ownership checks in service/repository queries.
- Never trust user IDs supplied in request bodies for authorization.
- Avoid returning ORM objects directly.
- Keep AI provider errors separate from internal stack traces.
- Add request IDs for debugging.
- Document endpoints using FastAPI OpenAPI output.
