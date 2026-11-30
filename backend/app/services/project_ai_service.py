
import json
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


def generate_project_explanation(
    project_title: str,
    project_description: str,
    match_score: float,
    matching_skills: list[str],
    skills_to_improve: list[str],
):
    """
    Generate a personalised explanation for a project recommendation.

    Falls back to deterministic guidance if Groq is unavailable.
    """

    fallback = {
        "explanation": (
            f"{project_title} has a {match_score}% skill match. "
            + (
                "You already meet several project requirements. "
                if matching_skills
                else "This project can help you build foundational skills. "
            )
            + (
                "Focus on improving: "
                + ", ".join(skills_to_improve)
                + "."
                if skills_to_improve
                else "Continue developing your existing skills through implementation."
            )
        ),
        "learning_advice": [
            f"Review the project requirements for {project_title}.",
            "Build the project in small, testable milestones.",
            "Document the implementation and add it to your portfolio.",
        ],
    }

    api_key = settings.GROQ_API_KEY.get_secret_value() if settings.GROQ_API_KEY else None

    if not api_key:
        return fallback

    try:
        from groq import Groq

        client = Groq(api_key=api_key)

        prompt = {
            "project": project_title,
            "description": project_description,
            "match_score": match_score,
            "matching_skills": matching_skills,
            "skills_to_improve": skills_to_improve,
            "instruction": (
                "Explain why this project is suitable for the student. "
                "Give exactly three practical learning actions. "
                "Return valid JSON with keys explanation and learning_advice. "
                "Do not invent student experience or claim skills they do not have."
            ),
        }

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a practical career development mentor. "
                        "Give accurate, concise, encouraging advice."
                    ),
                },
                {
                    "role": "user",
                    "content": json.dumps(prompt),
                },
            ],
            temperature=0.3,
            response_format={"type": "json_object"},
        )

        content = response.choices[0].message.content
        result = json.loads(content)

        explanation = result.get("explanation")
        learning_advice = result.get("learning_advice")

        if (
            not isinstance(explanation, str)
            or not explanation.strip()
            or not isinstance(learning_advice, list)
            or len(learning_advice) != 3
            or not all(
                isinstance(item, str) and item.strip()
                for item in learning_advice
            )
        ):
            return fallback

        return {
            "explanation": explanation.strip(),
            "learning_advice": learning_advice,
        }

    except Exception:
        logger.exception("AI project explanation generation failed")
        return fallback
