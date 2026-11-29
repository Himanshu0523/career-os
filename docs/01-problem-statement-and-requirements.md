# 01 — Problem Statement and Requirements

## 1. Source

The requirements in this document are based on the uploaded **“Hackathon- Problem Statement.pdf”**, titled **AI-Powered Career Development Platform**, organised by UnsaidTalks.com and dated 29 November 2026.

The uploaded source is seven pages long. This document separates explicit hackathon requirements from CareerOS implementation choices.

## 2. Core problem statement

Build an AI-powered career development platform that helps students discover, plan and progress towards their desired technology careers.

The platform should understand a student's:
- Educational background
- Existing skills
- Interests
- Career aspirations

It should provide personalised career guidance and actionable learning recommendations, help identify skill gaps, generate structured learning roadmaps, recommend relevant projects and track progress.

The intended outcome is a clear, personalised and actionable path towards professional growth.

## 3. Hackathon mission — seven capabilities

[Hackathon requirement]

1. **Discover Career Paths:** Explore technology career options based on interests, skills and aspirations.
2. **Assess Their Skills:** Evaluate current technical knowledge and identify strengths and weaknesses.
3. **Identify Skill Gaps:** Understand which skills need development for desired career roles.
4. **Generate Personalised Roadmaps:** Use AI to create structured learning plans based on current level and career goals.
5. **Discover Practical Projects:** Recommend relevant projects to apply knowledge and build a portfolio.
6. **Track Their Progress:** Monitor completed tasks, learning milestones and skill development.
7. **Prepare for Opportunities:** Provide relevant interview preparation resources and career guidance.

The source encourages additional useful and innovative features, provided the core problem is addressed.

## 4. Suggested deliverables in the source

[Hackathon requirement]

The source lists these suggested product capabilities:

1. User onboarding
2. Career exploration
3. Skill assessment
4. AI-powered skill-gap analysis
5. Personalised learning roadmap with tasks, milestones and timelines
6. Project recommendations
7. Progress-tracking dashboard
8. Meaningful AI integration

The source explicitly says these are suggested capabilities. Priority should be given to functionality, usability and solution quality rather than adding more features.

## 5. Source sample scenarios

### Scenario A — Career recommendation

Input:
- Education: B.Tech Computer Science, 2nd Year
- Interests: Artificial Intelligence, Problem Solving
- Skills: Python, Basic Mathematics
- Career goal: Not sure

Illustrative expected output:
- Recommended paths: AI/ML Engineer, Data Scientist
- Suggested next step: Explore both through introductory learning modules and practical exercises
- Recommended skills: Python, Statistics, Linear Algebra, Machine Learning Fundamentals
- Suggested action: Complete a beginner-level AI project

### Scenario B — Skill-gap analysis

Input:
- Target role: Full Stack Developer
- Current skills: HTML, CSS, JavaScript
- Experience: Beginner

Illustrative expected output:
- Existing skills: Frontend Fundamentals
- Skills to develop: React, Backend Development, APIs, Databases, Git
- Identified gap: Backend development and database knowledge
- Recommended next step: A structured roadmap covering frontend frameworks, backend fundamentals and database integration

### Scenario C — Personalised roadmap

Input:
- Target role: AI/ML Engineer
- Current skills: Python, Basic Mathematics
- Available learning time: 10 hours per week
- Target timeline: 12 weeks

Illustrative roadmap:
- Weeks 1–3: Python and Mathematics; practise fundamentals
- Weeks 4–6: Data Analysis; work with datasets
- Weeks 7–9: Machine Learning; learn concepts and build a basic model
- Weeks 10–12: Practical Application; build and document an end-to-end project

The source says the roadmap should adapt to current skills and learning requirements.

These are examples, not fixed implementation requirements.

## 6. Evaluation criteria

[Hackathon requirement]

| Evaluation parameter | Weight |
|---|---:|
| Problem Understanding & Relevance | 15% |
| Product Functionality & Implementation | 25% |
| AI Integration & Effectiveness | 20% |
| UI/UX & User Experience | 15% |
| Innovation & Originality | 10% |
| Working Demonstration Recording | 15% |
| **Total** | **100%** |

The source warns that a polished presentation alone will not compensate for a non-functional product. The working project video must be uploaded and linked in the repository.

## 7. Success looks like

By the end of the experience, a student should be able to:
- Understand potential career paths aligned with interests
- Identify existing skills and areas requiring improvement
- Receive a personalised and actionable learning roadmap
- Discover practical portfolio projects
- Track learning progress and milestones
- Access relevant guidance to prepare for future opportunities

## 8. Submission requirements and FAQs

[Hackathon requirement]

- Submit the GitHub repository link through the Unstop competition portal.
- The repository must be public. The source says private repositories lead to disqualification.
- Hosting is optional, but an accessible hosted project may help evaluators.
- A screen-recording video showing the live, working project must be included in the repository README.
- The repository should contain source code, setup instructions, technologies used and a brief solution explanation.
- Clearly mention AI tools, APIs, models and third-party services.
- Ensure evaluators can review and demonstrate the project.
- Submit only work participants have the right to use and share.
- AI use is mandatory and must play a meaningful role.
- Publicly available APIs, models, frameworks, libraries and development tools may be used, with disclosure.
- A functional MVP with a few well-implemented core features is preferred; every suggested feature is not mandatory.
- Team-size and participation details must be checked on the Unstop competition page.

## 9. Requirement traceability

| Source requirement | CareerOS implementation | Acceptance evidence |
|---|---|---|
| Onboarding | Profile wizard | Profile saved and reloaded |
| Career discovery | Career catalog and recommendation | Student can browse and select a role |
| Skill assessment | Question bank and assessment attempt | Answers submitted and result persisted |
| Skill-gap analysis | Requirements comparison + AI explanation | Gap report shows current and required levels |
| Personalised roadmap | Validated AI roadmap | Roadmap phases/tasks persisted |
| Projects | Curated catalog + matching | Relevant project recommendations displayed |
| Progress tracking | Task progress and dashboard | Completion changes dashboard |
| AI integration | Career explanation, gap explanation, roadmap generation | AI calls and validated outputs demonstrated |
| Opportunity preparation | Preparation resources | Relevant resources visible, if included |

## 10. Product decisions beyond the source

The following are CareerOS decisions, not explicit organiser mandates:

- Product name: CareerOS
- React + Vite frontend
- Python + FastAPI backend
- PostgreSQL database
- Modular monolith
- Six-level proficiency scale
- Weighted career-fit scoring
- Groq/Ollama provider abstraction
- Curated project catalog
- Roadmap versioning
- Specific REST endpoints and database schema
