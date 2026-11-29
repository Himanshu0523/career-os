# 10 — Security, Testing and Quality

## 1. Authentication security

- Hash passwords with Argon2id or bcrypt.
- Use short-lived access tokens.
- Use refresh-token rotation/revocation if refresh tokens are implemented.
- Store browser refresh tokens in secure, HttpOnly, SameSite cookies where the deployment model supports it.
- Protect cookie-based flows against CSRF as appropriate.
- Keep signing secrets in environment variables.
- Never log tokens or passwords.

## 2. Authorisation and ownership

Every private query must be scoped to the authenticated user.

Unsafe pattern:
- Client sends `user_id`.
- Backend trusts that value to fetch a profile.

Safe pattern:
- Backend validates authentication.
- Backend obtains the current user's ID from the security context.
- Repository query filters by that ID.

Apply ownership checks to:
- Profile
- Student skills
- Assessments
- Skill reports
- Career goals
- Roadmaps
- Roadmap tasks
- Projects
- Progress evidence

## 3. AI security and privacy

- API keys remain on the server.
- Send only the minimum profile facts needed for a generation.
- Do not send passwords, tokens or unrelated personal data to an LLM.
- Treat user-provided text as untrusted input.
- Do not allow prompt text to override system/developer rules.
- Validate output with strict schemas and domain rules.
- Never execute generated code, shell commands or SQL.
- Rate-limit expensive generation endpoints.
- Set timeouts and response-size limits.
- Document provider data handling and retention assumptions.

## 4. Input validation

Validate:
- Email format
- Password policy
- Study year range
- Weekly hours
- Timeline duration
- Proficiency level
- URL format and allowed schemes
- Assessment answer structure
- Task status transitions
- Roadmap week ranges and task effort

## 5. Database quality

- Foreign keys and unique constraints
- Non-negative effort/time checks
- Valid proficiency range
- Transactions for assessment submission
- Transactions for progress updates
- Alembic migrations
- Idempotent seed scripts
- Backups for deployed database

## 6. Test strategy

### Unit tests
- Career scoring
- Skill-gap calculation
- Priority calculation
- Project matching
- Roadmap timeline validation
- Assessment scoring
- Progress aggregation

### Integration tests
- Repository queries
- Database constraints
- Service + repository workflows
- AI adapter mocked responses
- Invalid AI output handling

### API tests
- Registration/login
- Protected endpoints
- Onboarding
- Career goal selection
- Assessment lifecycle
- Skill-gap generation
- Roadmap generation
- Task progress updates

### Security tests
- User A cannot read User B's data.
- User A cannot update User B's roadmap task.
- Correct answers are not exposed before assessment submission.
- Secrets are absent from API responses.
- Malformed URLs and payloads are rejected.

### Frontend tests
- Form validation
- Route protection
- Loading/error states
- Assessment interaction
- Roadmap task updates
- Dashboard rendering from API data

## 7. AI quality test set

Maintain fixed fixtures for:
1. Beginner student with no selected career.
2. Student with Python and mathematics interested in AI.
3. Student targeting Full Stack Development with frontend skills only.
4. Intermediate backend student with partial skills.
5. Student with limited weekly availability.
6. Student whose skill data is incomplete.

For each fixture, verify:
- Recommendations reference catalog roles.
- Numeric gaps match deterministic calculations.
- Roadmap structure is valid.
- Time budget is respected or clearly flagged.
- Project recommendations exist in the catalog.
- Explanation is grounded and actionable.

## 8. Definition of quality

A feature is not done merely because its screen exists. It is done when:
- API works
- Data persists
- Validation exists
- Permission checks exist
- Loading/error states exist
- Tests cover critical behaviour
- End-to-end user journey works
