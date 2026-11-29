
# CareerOS — AI-Powered Career Development Platform

CareerOS is an AI-powered career development platform designed to help technology students move from career confusion to a structured, measurable learning journey.

It helps students explore technology careers, assess their current skills, identify skill gaps, generate personalised learning roadmaps, discover practical projects, and track their progress.

> **Project status:** Planning and documentation stage. The repository currently contains project documentation; application implementation and working features should be marked complete only after they are built and tested.

## Product Vision

CareerOS follows a continuous career-development cycle:

**Assess → Analyse → Plan → Build → Measure → Adapt**

The platform aims to answer five important questions:

1. Where am I in my current skill-development journey?
2. Which technology careers match my interests and capabilities?
3. Which skills do I need to improve?
4. What should I learn or build next?
5. How can I measure my progress?

## Target Audience

CareerOS is designed for technology students at every experience level.

| Student segment     | Main need                      | CareerOS solution                           |
| ------------------- | ------------------------------ | ------------------------------------------- |
| Beginners           | Discover suitable career paths | Guided career exploration                   |
| Intermediate        | Understand skill gaps          | Skill assessment and gap analysis           |
| Advanced            | Improve practical readiness    | Projects and learning milestones            |
| Final-year students | Organise career preparation    | Personalised roadmaps and progress tracking |

## Planned Core Features

The following features are part of the proposed MVP scope. They are not claims of completed implementation.

- **Student onboarding:** Capture education, interests, experience, skills, and learning availability.
- **Career exploration:** Browse technology career paths and their skill requirements.
- **Skill assessment:** Evaluate knowledge through structured questions.
- **Career recommendations:** Identify potentially suitable career paths using profile and skill information.
- **Skill-gap analysis:** Compare current proficiency with target-career requirements.
- **AI-powered explanations:** Explain skill gaps and recommend learning actions.
- **Personalised roadmaps:** Generate structured learning phases, tasks, milestones, and timelines.
- **Project recommendations:** Suggest practical projects based on identified skill gaps.
- **Progress tracking:** Track completed tasks, milestones, and supporting evidence.
- **Adaptive learning:** Use new assessment results and evidence to improve future recommendations.

## Technology Stack

| Layer               | Technology                                   |
| ------------------- | -------------------------------------------- |
| Frontend            | React, Vite, JavaScript                      |
| UI and styling      | Tailwind CSS, Lucide React                   |
| Routing             | React Router                                 |
| Server state        | TanStack Query                               |
| Backend             | Python, FastAPI                              |
| Validation          | Pydantic                                     |
| ORM                 | SQLAlchemy                                   |
| Database migrations | Alembic                                      |
| Database            | PostgreSQL                                   |
| Testing             | Pytest                                       |
| AI integration      | LLM provider adapter (Groq / Ollama options) |

The selected architecture is a **modular monolith**. It keeps the MVP maintainable and avoids unnecessary microservice complexity.

## AI Architecture

CareerOS uses a hybrid AI approach rather than depending entirely on an LLM.

| Responsibility              | Approach                        |
| --------------------------- | ------------------------------- |
| Skill-gap calculation       | Deterministic Python logic      |
| Assessment scoring          | Server-side Python logic        |
| Career ranking              | Documented scoring rules        |
| Learning roadmap generation | LLM with structured output      |
| Gap explanations            | LLM using verified profile data |
| Output validation           | Pydantic schemas                |
| Persistence                 | PostgreSQL                      |

**Important design principle:** AI generates explanations and learning plans. Application logic remains responsible for calculations, permissions, validation, and progress records.

RAG, vector databases, and multi-agent orchestration are not required for the initial MVP.

## System Architecture

```mermaid
flowchart TD
    U[Student] --> FE[React + Vite]
    FE --> API[FastAPI REST API]

    API --> AUTH[Authentication]
    API --> PROFILE[Student Profile]
    API --> CAREER[Career Exploration]
    API --> ASSESS[Skill Assessment]
    API --> GAP[Skill Gap Engine]
    API --> ROADMAP[Roadmap Engine]
    API --> PROJECT[Project Recommendations]
    API --> PROGRESS[Progress Tracking]

    AUTH --> DB[(PostgreSQL)]
    PROFILE --> DB
    CAREER --> DB
    ASSESS --> DB
    GAP --> DB
    ROADMAP --> DB
    PROJECT --> DB
    PROGRESS --> DB

    GAP --> AI[AI Orchestration Layer]
    ROADMAP --> AI
    CAREER --> AI
    AI --> LLM[LLM Provider Adapter]
    AI --> VALIDATE[Pydantic Validation]
```

See the detailed [System Architecture](docs/04-system-architecture.md).

## Repository Structure

```text
career-os/
│
├── docs/
│   ├── README.md
│   ├── 00-product-overview.md
│   ├── 01-problem-statement-and-requirements.md
│   ├── 02-user-journeys-and-ux.md
│   ├── 03-feature-specification.md
│   ├── 04-system-architecture.md
│   ├── 05-database-design.md
│   ├── 06-ai-architecture.md
│   ├── 07-api-contract.md
│   ├── 08-frontend-architecture.md
│   ├── 09-backend-architecture.md
│   ├── 10-security-testing-and-quality.md
│   ├── 11-implementation-roadmap.md
│   ├── 12-deployment-and-submission.md
│   └── 13-decisions-and-open-questions.md
│
├── .gitignore
└── README.md
```

The application source directories will be added as implementation begins.

## Documentation

The `docs/` directory contains the detailed product and engineering specifications.

| Document                                                               | Description                                     |
| ---------------------------------------------------------------------- | ----------------------------------------------- |
| [Documentation Index](docs/README.md)                                   | Start here                                      |
| [Product Overview](docs/00-product-overview.md)                         | Vision, audience, scope, and product principles |
| [Problem Statement](docs/01-problem-statement-and-requirements.md)      | Requirements and acceptance criteria            |
| [User Journeys](docs/02-user-journeys-and-ux.md)                        | Personas, journeys, and screens                 |
| [Feature Specification](docs/03-feature-specification.md)               | Functional feature details                      |
| [System Architecture](docs/04-system-architecture.md)                   | Components and system design                    |
| [Database Design](docs/05-database-design.md)                           | PostgreSQL schema and relationships             |
| [AI Architecture](docs/06-ai-architecture.md)                           | AI workflows, scoring, prompts, and validation  |
| [API Contract](docs/07-api-contract.md)                                 | REST API specifications                         |
| [Frontend Architecture](docs/08-frontend-architecture.md)               | React structure and UI conventions              |
| [Backend Architecture](docs/09-backend-architecture.md)                 | FastAPI modules and service boundaries          |
| [Security and Testing](docs/10-security-testing-and-quality.md)         | Security, privacy, and quality checks           |
| [Implementation Roadmap](docs/11-implementation-roadmap.md)             | Milestones and definition of done               |
| [Deployment and Submission](docs/12-deployment-and-submission.md)       | Setup, deployment, and hackathon submission     |
| [Decisions and Open Questions](docs/13-decisions-and-open-questions.md) | Assumptions and pending decisions               |

## Planned End-to-End MVP Flow

```text
Register / Login
       ↓
Student Onboarding
       ↓
Explore and Select Career
       ↓
Complete Skill Assessment
       ↓
Calculate Skill Gaps
       ↓
Generate Personalised Roadmap
       ↓
Complete Learning Tasks
       ↓
Track Progress
       ↓
Reassess and Adapt
```

## Development Roadmap

The implementation is planned in vertical milestones:

1. Project foundation and database setup
2. Authentication and student onboarding
3. Career and skill catalog
4. Skill assessment
5. Skill-gap analysis
6. Personalised roadmap generation
7. Project recommendations
8. Progress tracking and adaptation
9. Integration, testing, and hardening
10. Deployment and hackathon submission

See the [Implementation Roadmap](docs/11-implementation-roadmap.md) for detailed tasks and completion criteria.

## Getting Started

**Application setup instructions are not available yet**, because the application source code has not been published in this repository.

For now, start by reviewing the project specifications in [`docs/README.md`](docs/README.md).

Setup commands, environment variables, database migrations, seed instructions, and deployment steps should be added here once the corresponding implementation is ready.

## Hackathon Submission

The repository is intended to document and support the CareerOS hackathon project.

Before final submission, update this section with:

- Working application/demo URL, if deployed.
- Screen-recording link demonstrating the working project.
- Final GitHub repository link.
- Actual implemented features and known limitations.
- AI provider and model details used in the final implementation.

## Product Principles

- **Personalisation:** Recommendations should reflect the student's actual profile and goals.
- **Actionability:** Every important skill gap should lead to a practical next step.
- **Explainability:** Show why a career or project is recommended.
- **Evidence-aware:** Distinguish self-reported skills from assessed or demonstrated skills.
- **Reliability:** Validate AI-generated output before saving or displaying it.
- **Trust:** Never promise guaranteed placement or employability.

---

**CareerOS — Turn career confusion into a measurable development journey.**
