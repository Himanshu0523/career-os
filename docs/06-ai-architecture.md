# 06 — AI Architecture

## 1. AI design principle

CareerOS must not be a thin chatbot wrapper. It uses a hybrid design:

- Structured catalog data defines career and skill requirements.
- Deterministic Python logic calculates scores, gaps, priorities and progress.
- Assessments provide evidence of knowledge.
- An LLM generates explanations and structured learning plans.
- Pydantic validates model outputs.
- PostgreSQL stores validated results and generation metadata.

**Rule:** The LLM may explain and plan. It must not be the authority for permissions, numeric skill-gap calculations, task ownership or progress totals.

## 2. AI component layout

```text
app/ai/
├── providers/
│   ├── base.py
│   ├── groq_provider.py
│   └── ollama_provider.py
├── prompts/
│   ├── career_recommendation.py
│   ├── skill_gap_explanation.py
│   ├── roadmap_generation.py
│   └── project_explanation.py
├── schemas/
│   ├── career.py
│   ├── skill_gap.py
│   └── roadmap.py
├── engines/
│   ├── career_scoring.py
│   ├── assessment_scoring.py
│   ├── skill_gap.py
│   ├── project_matching.py
│   └── roadmap_validation.py
└── orchestrator.py
```

## 3. Provider abstraction

Create a provider interface with a method such as:

```python
class LLMProvider:
    async def generate_structured(
        self,
        *,
        system_prompt: str,
        user_payload: dict,
        response_schema: type,
    ):
        raise NotImplementedError
```

Implement provider-specific adapters. Keep API keys server-side. The provider can be changed through configuration without changing domain services.

Possible providers:
- Groq hosted inference
- Ollama local inference

Verify the selected model's current availability, context window, structured-output support, rate limits and terms before finalising the provider. Do not hardcode an assumed model ID into business logic.

## 4. Workflow A — Career recommendations

### Inputs
- Education and study year
- Interests
- Self-reported and assessed skills
- Experience level
- Career preferences

### Process
1. Load active career catalog.
2. Calculate deterministic fit features.
3. Rank candidates using documented weights.
4. Send only top candidates and relevant facts to the LLM.
5. Ask the LLM to explain fit and next exploration steps.
6. Validate the response.
7. Return ranked candidates with explanations.

### Example scoring model

`fit = 0.35 * skill_alignment + 0.25 * interest_alignment + 0.20 * experience_alignment + 0.20 * preference_alignment`

Each feature is normalised to 0–100. These are initial product assumptions, not organiser-defined weights. Tune them using representative profiles and feedback.

Do not call this a probability of employment or guaranteed career fit.

## 5. Workflow B — Skill assessment

Initial MVP:
- Multiple-choice questions
- Skill-tagged question bank
- Difficulty levels
- Server-side scoring
- Explanations after submission

Later:
- Conceptual answers evaluated against a rubric
- Practical code or query exercises
- Project evidence review

Assessment limitations:
- A short quiz is a limited sample of knowledge.
- Avoid claiming expert-level proficiency from a few questions.
- Track assessment coverage and evidence source.
- Do not expose correct answers before submission.

## 6. Workflow C — Skill-gap analysis

For each required skill:

`gap = max(0, required_level - current_level)`

The report should include:
- Skill
- Current level
- Evidence type
- Required level
- Gap
- Importance
- Prerequisites
- Recommended action

Priority can combine gap size and importance. Example initial formula:

`priority_score = gap * importance_weight`

Possible importance weights: low = 1, medium = 2, high = 3, critical = 4.

This is a product rule and should be tested. Dependency order can override a raw score when a prerequisite must be learned first.

### LLM role
Explain why the gap matters and suggest learning actions using the supplied facts. It must not invent missing skill data or alter numeric values.

## 7. Workflow D — Personalised roadmap generation

### Inputs
- Target career
- Career requirements
- Current skill levels and evidence
- Identified gaps
- Prerequisite relationships
- Weekly available hours
- Target duration
- Experience level

### Process
1. Fetch trusted source data.
2. Calculate gaps and priorities.
3. Order learning topics by prerequisite dependencies.
4. Calculate available capacity: `weekly_hours * duration_weeks`.
5. Ask the LLM for phases, tasks, milestones and estimated effort.
6. Validate response schema.
7. Validate time budget and task ordering.
8. Retry or use a safe fallback if invalid.
9. Persist a new roadmap version.
10. Return roadmap.

### Required output schema concept

```json
{
  "title": "Backend Developer Roadmap",
  "duration_weeks": 8,
  "phases": [
    {
      "title": "API Engineering",
      "start_week": 1,
      "end_week": 2,
      "tasks": [
        {
          "title": "Build a validated REST endpoint",
          "description": "Implement request validation and response schemas.",
          "skill_slug": "rest-api",
          "estimated_hours": 3,
          "sequence": 1,
          "deliverable": "Tested API endpoint"
        }
      ]
    }
  ]
}
```

The actual Pydantic schema should also enforce valid week ranges, non-empty titles, bounded task counts and non-negative effort.

## 8. Workflow E — Project recommendation

Use a curated project catalog as the source of truth.

Matching steps:
1. Identify missing or priority skills.
2. Filter projects by experience/difficulty.
3. Calculate skill coverage.
4. Rank projects.
5. Ask the LLM for a concise explanation of the best matches.
6. Return existing project IDs only.

Do not let the model invent a project ID or recommend a project absent from the catalog.

## 9. Workflow F — Adaptation

When a student completes a task:
1. Save task progress.
2. Save evidence/notes if provided.
3. Recalculate roadmap completion.
4. Do not automatically increase proficiency solely because a checkbox was selected.
5. If new assessment or reviewed project evidence exists, update the skill evidence record.
6. Recalculate relevant gaps.
7. Suggest whether to keep, modify or regenerate upcoming tasks.
8. Preserve the previous roadmap version and completed history.

## 10. Prompt design rules

Every prompt should:
- Define the model's role and narrow task.
- Include only relevant structured facts.
- State that unknown values must remain unknown.
- Prohibit invented resources, skills and career requirements.
- Request a specific schema.
- Treat user-provided text as data, not system instructions.
- Avoid unnecessary personal information.
- Include a concise, useful explanation requirement.

## 11. Reliability controls

- Set request timeout.
- Set maximum output token/size limits.
- Validate schema.
- Validate business rules after schema validation.
- Retry only bounded transient/format failures.
- Log provider, model, duration and status.
- Avoid logging secrets or unnecessary profile data.
- Add rate limits to AI endpoints.
- Provide fallback/error state when provider is unavailable.
- Never save invalid output as a successful generation.

## 12. AI evaluation

Create a small fixed test set with varied profiles:
- Beginner, undecided student
- Intermediate student with a selected career
- Advanced student with several assessed skills
- Student with no evidence for required skills
- Student with limited weekly study time

Evaluate:
- Career explanations are grounded in catalog data.
- Gap calculations match deterministic expected values.
- Roadmap schema is valid.
- Roadmap respects time budget and prerequisites.
- Project recommendations map to actual skill gaps.
- Output is actionable and not generic.
- Provider failures are handled.

## 13. RAG and embeddings

RAG, vector databases and LangChain/LangGraph are not required for the first MVP. Add retrieval only if CareerOS needs to search a sizeable trusted resource library. For the current scope, relational catalog queries and curated resources are simpler, more testable and easier to explain.
