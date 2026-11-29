# 02 — User Journeys and UX Specification

## 1. User roles

The MVP has one primary role: `student`.

Administrative career-catalog management can initially be performed through seed files or controlled database scripts. A public admin portal is not required for the first MVP.

## 2. Primary journey

```text
Landing
  -> Register / Login
  -> Onboarding
  -> Career exploration
  -> Select target career (or remain undecided)
  -> Skill assessment
  -> Skill-gap report
  -> Personalised roadmap
  -> Project recommendations
  -> Complete tasks
  -> Progress dashboard
  -> Reassess and adapt
```

## 3. Onboarding journey

Collect the minimum information needed for useful personalisation.

| Section | Fields |
|---|---|
| Education | Degree, branch/field, study year, institution (optional) |
| Experience | Beginner, intermediate, advanced |
| Interests | AI/ML, web, backend, data, cloud, security, etc. |
| Skills | Skill names and self-reported levels |
| Career preference | One or more target roles, or “I am exploring” |
| Availability | Hours per week |
| Timeline | Desired preparation period |

UX requirements:
- Use a step-by-step form.
- Show progress through the steps.
- Allow the user to go back.
- Validate required fields inline.
- Save progress so a refresh does not erase the onboarding.
- Explain that self-reported skills are not the same as assessed skills.
- Do not require a career goal before career discovery.

## 4. Career exploration journey

Career cards should show:
- Role title
- Short description
- Typical responsibilities
- Key skills
- Example projects
- Beginner prerequisites
- “View details” and “Select this goal” actions

A recommendation must include a short explanation of why the role may fit the profile. Do not present a match score without explaining its inputs and limitations.

## 5. Assessment journey

1. Show assessment purpose and estimated duration.
2. Present questions with clear progress.
3. Do not expose answer keys in the question response.
4. Allow answer changes before submission.
5. Submit answers once or support idempotent resubmission.
6. Show score, skill coverage, strengths and recommended review topics.
7. Save attempt history.

For the first MVP, multiple-choice questions are sufficient. Conceptual and practical assessment can be added later.

## 6. Skill-gap report journey

The report should contain:
- Selected target role
- Skills required by that role
- Student's current level
- Required level
- Gap amount
- Importance/priority
- Evidence source
- Explanation of why the skill matters
- Suggested next action

Clearly label skills that are self-reported versus assessed.

## 7. Roadmap journey

Roadmap page should show:
- Goal and target duration
- Weekly time availability
- Phases in sequence
- Tasks within each phase
- Estimated effort
- Prerequisites
- Completion state
- Project milestones

A student should be able to mark a task complete, reopen it if needed, and add evidence or notes.

Do not mark a skill as mastered merely because a learning task was checked off.

## 8. Project recommendation journey

Project cards should display:
- Project title
- Difficulty
- Estimated duration
- Skills practised
- Learning outcomes
- Deliverables
- Why it is recommended

A selected project should appear in the student's project area with status and optional repository/demo URL.

## 9. Dashboard requirements

Recommended dashboard sections:

1. Welcome and selected career goal
2. Current roadmap and completion
3. Next recommended action
4. Skill strengths and gaps
5. Current phase
6. Selected projects
7. Recent activity

Prioritise the next actionable task over decorative charts. Every dashboard metric must be derived from persisted application data.

## 10. Main navigation

- Dashboard
- Explore Careers
- Assessments
- Skill Gap Analysis
- My Roadmap
- Projects
- My Progress
- Career Preparation (if implemented)
- Settings

## 11. UX states

Every data-driven page must handle:
- Initial loading
- Empty state
- Success state
- Validation error
- Network/API error
- AI provider unavailable
- Permission denied
- Not found

For AI generation, show a clear pending/loading state and a retry action. Do not leave the user with a blank page if a provider fails.

## 12. Accessibility and responsive behaviour

- Use semantic headings and form labels.
- Ensure keyboard navigation for forms and dialogs.
- Provide visible focus states.
- Do not rely on colour alone to communicate status.
- Use readable contrast and font sizes.
- Support mobile-width layouts even if desktop is the primary demo target.
- Give charts text summaries or accessible labels.

## 13. Visual direction

Suggested design direction:
- Clean, modern student-focused SaaS interface
- Light background with navy/indigo accents
- Consistent spacing and typography
- Restrained use of gradients
- Clear cards and progress indicators
- Charts only when they communicate meaningful progress
- Avoid excessive animations and decorative AI chat interfaces
