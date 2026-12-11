import json
import logging

from app.core.config import settings
from app.schemas.interview import AnswerEvaluation, InterviewQuestion

logger = logging.getLogger(__name__)


def _fallback_question(focus_skill: str, difficulty: str) -> InterviewQuestion:
    return InterviewQuestion(
        question=(
            f"Explain a practical approach to {focus_skill}, including one key "
            "trade-off and how you would validate your solution."
        ),
        topic=focus_skill,
        difficulty=difficulty,
        hint=(
            "Start with the problem constraints, then state your approach, the "
            "main trade-off, and how you would test it."
        ),
        source="fallback",
    )


def _fallback_evaluation() -> AnswerEvaluation:
    return AnswerEvaluation(
        score=0,
        strengths=[],
        missing_concepts=[
            "AI evaluation is unavailable in this session. Re-run when the Groq service is configured."
        ],
        improved_answer=(
            "State the problem constraints, your approach, the main trade-off, "
            "and how you would test the result."
        ),
        source="fallback",
    )


def generate_interview_question(
    target_role: str,
    focus_skill: str,
    difficulty: str = "Advanced",
) -> InterviewQuestion:
    """Generate one interview question, falling back to a deterministic prompt."""

    fallback = _fallback_question(focus_skill, difficulty)
    api_key = settings.GROQ_API_KEY

    if not api_key:
        return fallback

    try:
        from groq import Groq

        client = Groq(api_key=api_key.get_secret_value())
        payload = {
            "target_role": target_role,
            "focus_skill": focus_skill,
            "difficulty": difficulty,
        }

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a senior technical interviewer. Ask one practical, "
                        "scenario-based question. Return valid JSON with keys "
                        "question, topic, difficulty, and hint."
                    ),
                },
                {
                    "role": "user",
                    "content": json.dumps(payload),
                },
            ],
            temperature=0.4,
            response_format={"type": "json_object"},
        )

        result = InterviewQuestion.model_validate_json(
            response.choices[0].message.content or ""
        )
        return result
    except Exception:
        logger.exception("Interview question generation failed")
        return fallback


def evaluate_interview_answer(
    question: str,
    answer: str,
) -> AnswerEvaluation:
    """Grade an interview answer, falling back to a deterministic response."""

    fallback = _fallback_evaluation()
    api_key = settings.GROQ_API_KEY

    if not api_key:
        return fallback

    try:
        from groq import Groq

        client = Groq(api_key=api_key.get_secret_value())
        payload = {
            "question": question,
            "candidate_answer": answer,
        }

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a strict, constructive senior engineering interviewer. "
                        "Grade clarity, technical depth, and missing concepts. "
                        "Return valid JSON with keys score, strengths, missing_concepts, "
                        "and improved_answer."
                    ),
                },
                {
                    "role": "user",
                    "content": json.dumps(payload),
                },
            ],
            temperature=0.2,
            response_format={"type": "json_object"},
        )

        return AnswerEvaluation.model_validate_json(
            response.choices[0].message.content or ""
        )
    except Exception:
        logger.exception("Interview answer evaluation failed")
        return fallback