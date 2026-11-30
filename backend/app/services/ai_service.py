
import json

from groq import Groq

from app.core.config import settings


def generate_skill_gap_explanation(
    career_title: str,
    readiness_percentage: float,
    gaps: list[dict],
) -> dict:
    """
    AI explains deterministic skill-gap results.
    It must not calculate or modify readiness scores.
    """

    fallback = {
        "overview": (
            f"Your current readiness for {career_title} is "
            f"{readiness_percentage}%. Focus on the highest-priority "
            "missing skills first."
        ),
        "action_plan": [
            {
                "skill": item["skill_name"],
                "action": item["recommendation"],
            }
            for item in gaps[:5]
            if item["gap_score"] > 0
        ],
    }

    api_key = settings.GROQ_API_KEY

    if not api_key:
        return fallback

    try:
        client = Groq(
            api_key=api_key.get_secret_value()
        )

        payload = {
            "career": career_title,
            "readiness_percentage": readiness_percentage,
            "skill_gaps": gaps,
        }

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a career learning advisor. "
                        "Explain the supplied skill gaps in simple language. "
                        "Do not change scores or invent skills. "
                        "Return valid JSON with keys overview and action_plan. "
                        "action_plan must be a list of objects containing "
                        "skill and action."
                    ),
                },
                {
                    "role": "user",
                    "content": json.dumps(payload),
                },
            ],
            temperature=0.3,
            response_format={"type": "json_object"},
        )

        result = json.loads(
            response.choices[0].message.content
        )

        if (
            not isinstance(result.get("overview"), str)
            or not isinstance(result.get("action_plan"), list)
        ):
            return fallback

        return result

    except Exception:
        # AI failure must not break the core skill-gap feature.
        return fallback
