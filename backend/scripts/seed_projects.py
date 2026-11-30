
from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import Project, ProjectSkill, Skill, Career


PROJECTS = [
    {
        "title": "REST API with Authentication",
        "slug": "rest-api-authentication",
        "description": "Build a secure REST API with authentication, authorization, validation, and database integration.",
        "difficulty": "beginner",
        "estimated_hours": 15,
        "objectives": "Learn API design, authentication, CRUD operations, and database integration.",
        "expected_outcomes": "A working API with protected endpoints and documented requests.",
        "portfolio_guidance": "Publish the source code, API documentation, architecture diagram, and test results.",
        "career_slug": None,
        "skills": {
            "Python": "beginner",
            "SQL": "beginner",
        },
    },
    {
        "title": "Real-Time Chat Application",
        "slug": "real-time-chat-application",
        "description": "Build a real-time chat application with private conversations, groups, and online presence.",
        "difficulty": "intermediate",
        "estimated_hours": 35,
        "objectives": "Understand WebSockets, backend events, database persistence, and authentication.",
        "expected_outcomes": "A working real-time chat application with message history.",
        "portfolio_guidance": "Include architecture documentation, a demo video, and performance test results.",
        "career_slug": None,
        "skills": {
            "Python": "intermediate",
            "SQL": "intermediate",
        },
    },
    {
        "title": "AI-Powered Resume Analyzer",
        "slug": "ai-resume-analyzer",
        "description": "Build a resume analysis system that extracts skills and compares them with job descriptions.",
        "difficulty": "intermediate",
        "estimated_hours": 30,
        "objectives": "Learn text processing, embeddings, semantic similarity, and API integration.",
        "expected_outcomes": "A system that produces structured resume analysis and skill-gap suggestions.",
        "portfolio_guidance": "Show sample inputs, evaluation results, model limitations, and an architecture diagram.",
        "career_slug": None,
        "skills": {
            "Python": "intermediate",
        },
    },
    {
        "title": "Sales Data Analytics Dashboard",
        "slug": "sales-data-analytics-dashboard",
        "description": "Analyze sales data and build a dashboard showing trends, revenue, and business metrics.",
        "difficulty": "beginner",
        "estimated_hours": 20,
        "objectives": "Practice data cleaning, exploratory analysis, SQL queries, and visualization.",
        "expected_outcomes": "A reproducible analysis with useful charts and business insights.",
        "portfolio_guidance": "Include the dataset source, cleaning steps, SQL queries, and insight summary.",
        "career_slug": None,
        "skills": {
            "Python": "beginner",
            "SQL": "beginner",
        },
    },
    {
        "title": "Full-Stack E-Commerce Platform",
        "slug": "fullstack-ecommerce-platform",
        "description": "Create an e-commerce platform with product discovery, cart, checkout, and order management.",
        "difficulty": "advanced",
        "estimated_hours": 60,
        "objectives": "Practice frontend-backend integration, API security, database design, and payment workflows.",
        "expected_outcomes": "A deployed e-commerce application with documented user flows.",
        "portfolio_guidance": "Include deployment links, architecture, security considerations, and test coverage.",
        "career_slug": None,
        "skills": {
            "Python": "intermediate",
            "SQL": "intermediate",
        },
    },
]


def seed_projects():
    db = SessionLocal()

    try:
        skills = {
            skill.name.strip().casefold(): skill
            for skill in db.scalars(select(Skill)).all()
        }

        careers = {
            career.slug: career
            for career in db.scalars(select(Career)).all()
        }

        created = 0
        skipped = 0

        for data in PROJECTS:
            existing = db.scalar(
                select(Project).where(
                    Project.slug == data["slug"]
                )
            )

            if existing:
                skipped += 1
                continue

            career = (
                careers.get(data["career_slug"])
                if data["career_slug"]
                else None
            )

            project = Project(
                title=data["title"],
                slug=data["slug"],
                description=data["description"],
                difficulty=data["difficulty"],
                estimated_hours=data["estimated_hours"],
                objectives=data["objectives"],
                expected_outcomes=data["expected_outcomes"],
                portfolio_guidance=data["portfolio_guidance"],
                career_id=career.id if career else None,
            )

            for skill_name, required_level in data["skills"].items():
                skill = skills.get(skill_name.casefold())

                if skill is None:
                    print(
                        f"Skipping unavailable skill: {skill_name}"
                    )
                    continue

                project.skill_links.append(
                    ProjectSkill(
                        skill_id=skill.id,
                        required_level=required_level,
                    )
                )

            db.add(project)
            created += 1

        db.commit()

        print(f"Created projects: {created}")
        print(f"Skipped existing projects: {skipped}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_projects()
