# 08 — Frontend Architecture

## 1. Stack

- React
- Vite
- JavaScript or TypeScript (choose one and use consistently; current project decision is not yet confirmed)
- Tailwind CSS
- React Router
- TanStack Query
- React Hook Form
- Zod
- Recharts
- Lucide React

## 2. Suggested structure

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── router.jsx
│   │   └── providers.jsx
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── feedback/
│   │   └── charts/
│   ├── features/
│   │   ├── auth/
│   │   ├── onboarding/
│   │   ├── careers/
│   │   ├── assessments/
│   │   ├── skill-analysis/
│   │   ├── roadmaps/
│   │   ├── projects/
│   │   └── progress/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── styles/
│   └── main.jsx
├── .env.example
└── package.json
```

## 3. Route plan

| Route | Access | Page |
|---|---|---|
| `/` | Public | Landing |
| `/login` | Public | Login |
| `/register` | Public | Registration |
| `/onboarding` | Authenticated | Onboarding wizard |
| `/app` | Authenticated | Dashboard |
| `/app/careers` | Authenticated | Career explorer |
| `/app/careers/:careerId` | Authenticated | Career details |
| `/app/assessments` | Authenticated | Assessment list |
| `/app/assessments/:attemptId` | Authenticated | Assessment attempt |
| `/app/skill-analysis` | Authenticated | Skill-gap report |
| `/app/roadmaps` | Authenticated | Roadmap list |
| `/app/roadmaps/:roadmapId` | Authenticated | Roadmap detail |
| `/app/projects` | Authenticated | Project explorer |
| `/app/progress` | Authenticated | Progress dashboard |
| `/app/settings` | Authenticated | Profile/settings |

## 4. State management

Use TanStack Query for server state:
- Profile
- Careers
- Assessments
- Skill reports
- Roadmaps
- Projects
- Progress

Use local component state for:
- Modal visibility
- Current form step
- Temporary selections
- Tabs and filters

Avoid duplicating API data in multiple global stores. Invalidate or update relevant queries after mutations.

## 5. API client

Create one API client responsible for:
- Base URL
- JSON headers
- Access-token handling
- Consistent error parsing
- Request cancellation where appropriate
- Request IDs if implemented

Never put AI provider API keys in frontend environment variables.

## 6. Forms

- Use React Hook Form.
- Use Zod schemas for client-side feedback.
- Backend validation remains authoritative.
- Show field-level errors.
- Prevent duplicate submissions.
- Preserve entered data on recoverable API failure.

## 7. Reusable UI components

Suggested components:
- `AppShell`
- `Sidebar`
- `Topbar`
- `PageHeader`
- `CareerCard`
- `SkillBadge`
- `ProficiencyBar`
- `GapIndicator`
- `RoadmapTimeline`
- `RoadmapTaskCard`
- `ProjectCard`
- `ProgressSummary`
- `EmptyState`
- `ErrorState`
- `LoadingSkeleton`
- `ConfirmDialog`

## 8. Frontend feature boundaries

Each feature folder should contain its own:
- Components
- API functions
- Hooks
- Schemas
- Types (if TypeScript is selected)
- Page-level composition

Keep shared UI in `components/ui`, not business-specific components.

## 9. Data visualisation

Use charts only when they help answer a question:
- Skills against target requirements
- Completed versus pending tasks
- Weekly learning activity
- Roadmap completion

Every chart should have a clear title, units/labels and a text summary. Do not invent an overall career-readiness percentage unless a documented, defensible calculation exists.

## 10. Environment

Example:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Only public frontend configuration belongs in `VITE_` variables. Secrets must stay on the backend.

## 11. Quality requirements

- Route guards for authenticated pages
- Responsive layouts
- Loading/empty/error states
- Accessible forms
- No hardcoded student analytics
- No direct database access from frontend
- No AI prompt construction that bypasses backend validation
