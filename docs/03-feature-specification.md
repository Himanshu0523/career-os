# 03 — Feature Specification

This document defines functional behaviour and acceptance criteria for the CareerOS modules.

## F-01 — Authentication

### Requirements
- Student can register with name, email and password.
- Student can log in and log out.
- Email must be unique.
- Password must be stored as a secure hash.
- Protected APIs require authentication.
- The authenticated user identity must come from validated credentials, not a client-supplied user ID.

### Acceptance criteria
- Duplicate email registration is rejected.
- Invalid credentials return a generic authentication error.
- Unauthenticated access to protected endpoints returns `401`.
- User A cannot access User B's private data.

## F-02 — Student profile and onboarding

### Requirements
- Store education, study year, interests, experience level, availability and timeline.
- Store self-reported skills separately from assessed skill evidence.
- Allow career goal to be undecided.
- Allow profile updates.

### Acceptance criteria
- Profile survives logout/login.
- Invalid values are rejected.
- Updating profile does not erase assessment history or roadmap history.

## F-03 — Career catalog and exploration

### Requirements
- Maintain a curated catalog of technology roles.
- Each role has a description, responsibilities, level and skill requirements.
- Student can browse, search and view details.
- Student can select a career goal.

### Acceptance criteria
- Career details show associated skills and expected proficiency.
- A selected goal is associated with the authenticated student.
- Catalog data is seeded and version-controlled.

## F-04 — Career recommendation

### Requirements
- Compare profile interests, current skills, experience and preferences against career catalog data.
- Return a ranked set of possible roles.
- Explain each recommendation.
- Label recommendation scores as estimates, not objective employability probabilities.

### Acceptance criteria
- Same input and same catalog version produce deterministic base scores.
- LLM explanation does not change the underlying computed score.
- No recommendation is presented as guaranteed career fit.

## F-05 — Skill assessment

### Requirements
- Support assessment attempts associated with a target role or selected skills.
- Questions have skill, difficulty, type, prompt, options and answer/rubric metadata.
- Student submits answers.
- Backend calculates results and records history.
- Correct answers are never sent before submission.

### Acceptance criteria
- Assessment attempt has a clear status.
- Invalid question IDs or answers are rejected.
- Score is calculated server-side.
- Duplicate submission does not create inconsistent results.
- Assessment result shows skill coverage and limitations.

## F-06 — Skill proficiency and evidence

### Requirements
- Store skill levels on a defined scale.
- Store source of proficiency: self-reported, assessment, project evidence or manual review.
- Preserve history where practical.
- Do not automatically promote a skill to expert based on a single quiz.

### Proposed proficiency scale

| Level | Label |
|---:|---|
| 0 | Not assessed / no evidence |
| 1 | Beginner |
| 2 | Basic |
| 3 | Intermediate |
| 4 | Advanced |
| 5 | Expert |

Level 0 means no validated level is currently available. It should not be interpreted as proof that the student knows nothing.

## F-07 — Skill-gap analysis

### Requirements
- Compare student proficiency against career-required proficiency.
- Calculate gap deterministically.
- Consider skill importance and prerequisites.
- Generate a human-readable explanation using AI.
- Persist report and input/catalog version.

### Formula

For each skill:

`gap = max(0, required_level - current_level)`

If no evidence exists, represent current proficiency as unknown or zero for the calculation while clearly labelling it as unassessed.

### Acceptance criteria
- Skills exceeding the required level are not marked as gaps.
- Missing required skills appear in the report.
- Every gap is linked to a career requirement.
- LLM cannot alter numeric gap values.

## F-08 — Personalised roadmap

### Requirements
- Use career goal, skill gaps, experience, available hours and target timeline.
- Generate phases, tasks, milestones and effort estimates.
- Respect prerequisites and available study time.
- Validate structured output.
- Persist roadmap versions.
- Allow task progress updates.

### Acceptance criteria
- Roadmap has at least one phase and actionable tasks.
- Task sequence respects known prerequisites.
- Estimated effort does not exceed the declared capacity without an explicit warning.
- Invalid AI output is retried or handled gracefully.
- Regeneration creates a new version instead of destroying prior history.

## F-09 — Project recommendations

### Requirements
- Maintain a curated project catalog.
- Map projects to skills and difficulty.
- Match projects to the student's skill gaps and roadmap.
- Explain why each project is recommended.

### Acceptance criteria
- Every recommendation references an existing project.
- Project difficulty is appropriate to student experience.
- Recommendation rationale identifies the skill coverage.

## F-10 — Progress tracking

### Requirements
- Student can update roadmap task status.
- Student can add notes/evidence where supported.
- Dashboard aggregates completed and pending tasks.
- Progress is persisted.
- Completion events can trigger a recommendation refresh.

### Acceptance criteria
- Refreshing the page does not lose progress.
- Dashboard values match task records.
- A task cannot be updated by a different user.
- Task completion alone does not automatically certify skill mastery.

## F-11 — Opportunity preparation

### Requirements
- Provide role-relevant interview topics, practice questions or preparation resources.
- Resources should be mapped to target career skills.
- Clearly identify curated resources versus AI-generated practice content.

### MVP recommendation
Start with a small curated set of interview topics and practice questions. Add a dynamic AI interview simulator only after core features work.

## F-12 — AI reliability

### Requirements
- AI provider calls are made server-side.
- Prompt inputs are grounded in saved profile and catalog data.
- Responses are schema-validated.
- Timeouts, rate limits and provider errors are handled.
- Generation metadata is logged without storing unnecessary sensitive data.

### Acceptance criteria
- Invalid output cannot be saved as a valid roadmap/report.
- AI provider failure does not corrupt user data.
- User sees a recoverable error state.
