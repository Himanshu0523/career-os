# 11 — Implementation Roadmap

## 1. Delivery approach

Build one complete vertical slice at a time. Each milestone must end in a runnable and testable state. Do not create every frontend screen first and postpone backend functionality.

## 2. Milestone 1 — Project foundation

### Tasks
- Create repository and root folders.
- Create React + Vite app.
- Create FastAPI app.
- Configure environment variables.
- Configure PostgreSQL.
- Configure SQLAlchemy and Alembic.
- Add health endpoint.
- Connect frontend to backend.
- Add CORS for local frontend origin.
- Add basic CI or lint/test scripts.

### Done when
- Frontend runs locally.
- Backend runs locally.
- Database connection works.
- Migration can run.
- Health endpoint responds.
- Frontend can call backend.

## 3. Milestone 2 — Authentication and onboarding

### Tasks
- User model and migration.
- Registration/login.
- Password hashing.
- Token lifecycle.
- Current-user dependency.
- Student profile model.
- Onboarding form and APIs.
- Student skills input.

### Done when
- Student can register, log in and log out.
- Protected routes work.
- Profile persists.
- User ownership tests pass.

## 4. Milestone 3 — Career and skill catalog

### Tasks
- Career and skill models.
- Career-skill mapping.
- Seed data for initial roles.
- Career browse/detail APIs.
- Career explorer UI.
- Career goal selection.

### Done when
- Student can explore seeded careers.
- Career requirements display correctly.
- Goal is saved to the authenticated student.

## 5. Milestone 4 — Assessment

### Tasks
- Question model and seed questions.
- Assessment attempt lifecycle.
- Safe question response schema.
- Answer submission.
- Server-side scoring.
- Result UI and history.

### Done when
- Student can complete an assessment.
- Correct answers are not exposed prematurely.
- Result persists.
- Assessment scoring tests pass.

## 6. Milestone 5 — Skill-gap analysis

### Tasks
- Skill evidence model/fields.
- Deterministic gap engine.
- Priority calculation.
- Skill-gap report schema.
- AI explanation prompt/provider adapter.
- Output validation.
- Report persistence and UI.

### Done when
- Numeric gap is calculated by Python.
- AI explanation uses actual report facts.
- Invalid provider output is handled.
- Report is saved and retrievable.

## 7. Milestone 6 — Personalised roadmap

### Tasks
- Roadmap models and migrations.
- Pydantic roadmap output schema.
- Prerequisite ordering.
- AI roadmap prompt.
- Capacity and timeline validation.
- Versioning.
- Roadmap UI and task updates.

### Done when
- Roadmap is generated from saved profile and goal.
- Tasks and phases persist.
- Timeline validation passes.
- Regeneration preserves old version.
- Student can update task status.

## 8. Milestone 7 — Project recommendations

### Tasks
- Project catalog and skill mappings.
- Seed project data.
- Matching engine.
- AI explanation.
- Project browse/detail UI.
- Select project and update status.

### Done when
- Recommendations reference actual catalog entries.
- Matching tests pass.
- Student can save selected projects.

## 9. Milestone 8 — Progress and adaptation

### Tasks
- Progress aggregates.
- Dashboard API.
- Skill progress API.
- Activity feed.
- Evidence submission.
- Roadmap adaptation recommendation.

### Done when
- Dashboard reflects persisted data.
- Progress remains after refresh/login.
- User ownership tests pass.
- Task completion does not falsely certify mastery.

## 10. Milestone 9 — Integration and hardening

- Run full API tests.
- Run frontend tests.
- Test complete demo scenario.
- Check mobile-width layout.
- Check all loading/error states.
- Validate AI provider failure behaviour.
- Review security and secrets.
- Fix broken links and empty states.
- Add seed/demo account instructions if appropriate.

## 11. Milestone 10 — Submission

- Public repository.
- Clean README.
- Setup instructions.
- Architecture and technology list.
- Environment variable example.
- Database migration and seed steps.
- AI provider/model/API disclosure.
- Live working-project screen recording.
- Google Drive or permitted video link in README.
- Final Unstop repository submission.

## 12. Suggested build order

If time is very limited, complete this vertical slice first:

`Register → Onboard → Select career → Assess → Calculate gaps → Generate roadmap → Complete task → Dashboard updates`

Only after this works end-to-end should optional features be added.

## 13. Release gate

Do not call the MVP complete until the definition-of-done checklist in the README/release checklist is satisfied and the demo can be repeated from a clean setup.
