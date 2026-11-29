# 12 — Deployment and Hackathon Submission

## 1. Local development prerequisites

- Git
- Node.js LTS
- npm
- Python supported by selected dependencies
- PostgreSQL
- VS Code or another editor
- AI provider account/API key if using hosted inference

Optional:
- Docker Desktop
- Redis, only if background jobs or caching are implemented

## 2. Local environment files

Frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Backend `.env`:

```env
APP_NAME=CareerOS API
APP_ENV=development
SECRET_KEY=generate-a-long-random-secret
DATABASE_URL=postgresql+psycopg://postgres:password@localhost:5432/careeros
AI_PROVIDER=groq
GROQ_API_KEY=
AI_MODEL=
FRONTEND_ORIGIN=http://localhost:5173
```

These are templates. Replace credentials and model settings locally. Never commit actual `.env` files.

## 3. Example local setup

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
alembic upgrade head
python -m uvicorn app.main:app --reload
```

### Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Exact commands may change depending on the final project structure and package scripts.

## 4. Database setup

Create a PostgreSQL database, configure `DATABASE_URL`, then run migrations:

```powershell
alembic upgrade head
```

Run seed scripts using the documented project command. Seed scripts must be safe to run more than once.

## 5. Deployment plan

Suggested deployment topology:
- Frontend: static hosting
- Backend: Python application hosting
- Database: managed PostgreSQL
- AI: selected hosted provider

Deployment checklist:
- Set production environment variables.
- Use a strong secret key.
- Configure CORS to the deployed frontend origin.
- Configure HTTPS.
- Run database migrations.
- Seed career/skill/project catalog.
- Verify health/readiness endpoints.
- Verify AI provider credentials and quotas.
- Test registration and the complete student journey.
- Avoid exposing internal exception traces.

Hosting is optional according to the hackathon source, but an accessible hosted project can help evaluators.

## 6. GitHub repository requirements

The uploaded hackathon statement says:
- Repository must be public.
- Private repositories can lead to disqualification.
- Include source code.
- Include setup instructions.
- Include technologies used.
- Include a brief solution explanation.
- Disclose AI tools, APIs, models and third-party services.
- Include a screen recording of the live working project in the README.

Only publish code and assets that the team has the right to use and share. Remove secrets, private data and credentials before making the repository public.

## 7. README sections to include

1. Project name and tagline
2. Problem statement
3. Solution overview
4. Features
5. Screenshots
6. Live demo URL, if hosted
7. Working demonstration video link
8. Architecture diagram
9. Technology stack
10. AI implementation and provider disclosure
11. Local setup instructions
12. Environment variables
13. Database migrations and seed instructions
14. API documentation
15. Testing instructions
16. Known limitations
17. Credits and third-party services

## 8. Demonstration recording

Suggested five-minute flow:
- 0:00–0:30: Problem and product
- 0:30–1:00: Registration/onboarding
- 1:00–1:40: Career exploration
- 1:40–2:20: Assessment
- 2:20–3:00: Skill-gap analysis
- 3:00–3:50: Personalised roadmap
- 3:50–4:20: Project recommendations
- 4:20–5:00: Progress tracking

Show actual working flows, not only slides or static mockups. Keep a backup recording and test the link in a private/incognito browser.

## 9. Final submission checklist

- [ ] Repository is public.
- [ ] No secrets or private credentials are committed.
- [ ] Setup instructions work from a clean clone.
- [ ] Migrations and seed steps are documented.
- [ ] Core journey works.
- [ ] AI provider/model/tools are disclosed.
- [ ] README contains working demo video link.
- [ ] Hosted URL works, if provided.
- [ ] Repository link is submitted through Unstop.
- [ ] Team submits only work it has rights to share.

## 10. Deadline note

The source PDF contains the event date but does not itself specify the final Unstop submission date/time. Confirm the final deadline and any extension on the official Unstop competition page. Do not use a deadline copied from an older discussion without checking the live listing.
