# 00 — Product Overview

## 1. Product vision

**CareerOS** is an AI-powered career development companion for technology students. It helps a student understand their current skills, explore suitable technology careers, identify the capabilities they need to develop, follow a practical learning roadmap and measure progress.

### Product promise

At any point, a student should be able to answer:

1. Where am I now?
2. Which technology careers may fit my interests and current capabilities?
3. What skills do I need for my selected career?
4. What should I work on next?
5. What evidence shows that I am progressing?

## 2. Problem being solved

The hackathon problem statement describes students who struggle to choose a career, understand required skills and prepare for industry opportunities. They often use scattered learning resources, generic roadmaps and unstructured advice. This can lead to learning without a clear direction or a way to measure meaningful progress.

CareerOS turns this into a guided journey rather than another generic learning-content website.

## 3. Target audience

The selected audience is **all technology students**, across experience levels.

| Segment | Typical need | Product response |
|---|---|---|
| Beginner / exploring | Understand possible careers | Guided career discovery |
| Intermediate | Choose a direction and identify gaps | Assessment and skill-gap analysis |
| Advanced | Build evidence and improve readiness | Projects, milestones and interview preparation |
| Final-year student | Organise preparation for opportunities | Time-bound roadmap and progress evidence |

The system must not assume that every student already knows their target role. Career goal can be undecided during onboarding.

## 4. Core product modules

1. Student onboarding and profile
2. Career catalog and career exploration
3. Skill catalog and proficiency records
4. Skill assessment
5. Career recommendation
6. Skill-gap analysis
7. Personalised learning roadmap
8. Practical project recommendations
9. Progress tracking
10. Opportunity preparation resources

## 5. MVP scope

### Must-have for the balanced MVP

- Registration and login
- Student onboarding
- Seeded career and skill catalog
- Career exploration and selection
- A working skill assessment flow
- Deterministic skill-gap calculation
- AI-generated explanation of the gap
- AI-generated structured roadmap with validation
- Project recommendations from a curated catalog
- Task completion and persisted progress
- Dashboard showing real persisted data

### Important if time allows

- Career recommendation ranking
- Conceptual-answer rubric evaluation
- Roadmap adaptation after reassessment
- Project evidence and repository links
- Interview preparation resources

### Out of scope for the first MVP

- Microservices
- Multi-agent orchestration
- Complex vector database/RAG infrastructure
- Automated job applications
- Guaranteed placement or job-readiness claims
- Social networking or mentor marketplace
- Mobile application
- Payment/subscription system

## 6. Product principles

### Personalisation
Use a student's education, interests, experience, available time, career goal and demonstrated skills.

### Actionability
Every identified gap should map to a learning action, milestone or practical project.

### Evidence-aware skill records
Clearly distinguish self-reported skills from skills supported by assessments or submitted evidence.

### Explainability
Show why a career or project is recommended. Avoid unsupported opaque scores.

### Adaptability
Progress should influence future recommendations without destroying previous roadmap history.

### Trust
Do not claim that an assessment or AI score guarantees employability.

## 7. Success measures

Suggested MVP product metrics:

- Onboarding completion rate
- Percentage of users who select or explore a career
- Assessment completion rate
- Percentage of AI generations passing schema validation
- Percentage of roadmaps with valid tasks and timelines
- Task completion rate
- Number of students who return to update progress
- User feedback on recommendation relevance

These are proposed product metrics, not hackathon-provided targets.

## 8. One end-to-end success scenario

A third-year B.Tech student enters their education, interests, skills and available study time. They explore Backend Development and select it as a goal. They complete an assessment. CareerOS compares their demonstrated skills with the role's requirements, explains their most important gaps, creates an eight-week roadmap, recommends a practical API project and tracks their completed tasks. When they demonstrate new skills, the platform can reassess and adapt the next steps.
