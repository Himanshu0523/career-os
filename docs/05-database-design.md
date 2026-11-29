# 05 — Database Design

## 1. Database choice

Use PostgreSQL as the primary relational database. Use SQLAlchemy for persistence and Alembic for schema migrations.

## 2. Core entities

### users
- `id` UUID primary key
- `name`
- `email` unique, indexed
- `password_hash`
- `created_at`
- `updated_at`
- `is_active`

### student_profiles
- `id` UUID primary key
- `user_id` unique foreign key to users
- `degree`
- `field_of_study`
- `study_year`
- `institution` nullable
- `experience_level`
- `weekly_learning_hours`
- `target_timeline_weeks`
- `created_at`
- `updated_at`

### skills
- `id` UUID primary key
- `name` unique
- `category`
- `description`
- `created_at`

### student_skills
- `id` UUID primary key
- `user_id` foreign key
- `skill_id` foreign key
- `proficiency_level` integer 0–5
- `evidence_type` (`self_reported`, `assessment`, `project`, `reviewed`)
- `confidence` nullable
- `last_assessed_at` nullable
- `created_at`
- `updated_at`

Add a unique constraint on `(user_id, skill_id)` for the current summary record. If historical skill evidence is needed, store separate evidence records rather than overwriting history.

### careers
- `id` UUID primary key
- `slug` unique
- `title`
- `description`
- `responsibilities` JSONB or related table
- `experience_level`
- `is_active`

### career_skills
- `id` UUID primary key
- `career_id` foreign key
- `skill_id` foreign key
- `required_level` integer 1–5
- `importance` (`low`, `medium`, `high`, `critical`)
- `is_prerequisite`
- unique `(career_id, skill_id)`

### career_goals
- `id` UUID primary key
- `user_id` foreign key
- `career_id` foreign key
- `priority`
- `status` (`active`, `paused`, `completed`, `archived`)
- `created_at`

### assessment_questions
- `id` UUID primary key
- `skill_id` foreign key
- `question_type`
- `difficulty`
- `prompt`
- `options` JSONB nullable
- `correct_answer` JSONB or protected answer field
- `explanation`
- `rubric` JSONB nullable
- `is_active`

Never serialize the protected answer field into the question response.

### assessment_attempts
- `id` UUID primary key
- `user_id` foreign key
- `career_id` nullable foreign key
- `status`
- `score`
- `started_at`
- `submitted_at`

### assessment_answers
- `id` UUID primary key
- `attempt_id` foreign key
- `question_id` foreign key
- `answer` JSONB
- `is_correct` nullable
- `score_awarded` nullable
- unique `(attempt_id, question_id)`

### skill_gap_reports
- `id` UUID primary key
- `user_id` foreign key
- `career_id` foreign key
- `catalog_version`
- `report_data` JSONB
- `created_at`

Persist computed skill gaps and explanations together, but keep deterministic numeric values distinguishable from generated prose.

### roadmaps
- `id` UUID primary key
- `user_id` foreign key
- `career_id` foreign key
- `version`
- `status`
- `weekly_hours`
- `duration_weeks`
- `generation_source`
- `created_at`
- unique `(user_id, career_id, version)`

### roadmap_phases
- `id` UUID primary key
- `roadmap_id` foreign key
- `title`
- `description`
- `sequence`
- `start_week`
- `end_week`

### roadmap_tasks
- `id` UUID primary key
- `phase_id` foreign key
- `skill_id` nullable foreign key
- `title`
- `description`
- `estimated_hours`
- `sequence`
- `task_type`
- `status`

### projects
- `id` UUID primary key
- `slug` unique
- `title`
- `description`
- `difficulty`
- `estimated_hours`
- `learning_outcomes` JSONB
- `is_active`

### project_skills
- `project_id` foreign key
- `skill_id` foreign key
- `importance`
- composite primary key `(project_id, skill_id)`

### user_projects
- `id` UUID primary key
- `user_id` foreign key
- `project_id` foreign key
- `status`
- `repository_url` nullable
- `demo_url` nullable
- `started_at`
- `completed_at`

### task_progress
- `id` UUID primary key
- `user_id` foreign key
- `task_id` foreign key
- `status`
- `notes` nullable
- `evidence_url` nullable
- `completed_at` nullable
- `updated_at`
- unique `(user_id, task_id)`

### ai_generations
- `id` UUID primary key
- `user_id` foreign key
- `generation_type`
- `provider`
- `model`
- `status`
- `input_version` nullable
- `output_json` JSONB nullable
- `error_code` nullable
- `latency_ms` nullable
- `created_at`

Avoid storing full prompts containing unnecessary personal information. Define retention and logging policy.

## 3. Entity relationship overview

```mermaid
erDiagram
    USERS ||--|| STUDENT_PROFILES : has
    USERS ||--o{ STUDENT_SKILLS : owns
    SKILLS ||--o{ STUDENT_SKILLS : describes
    CAREERS ||--o{ CAREER_SKILLS : requires
    SKILLS ||--o{ CAREER_SKILLS : maps
    USERS ||--o{ CAREER_GOALS : selects
    CAREERS ||--o{ CAREER_GOALS : selected
    USERS ||--o{ ASSESSMENT_ATTEMPTS : takes
    ASSESSMENT_ATTEMPTS ||--o{ ASSESSMENT_ANSWERS : contains
    CAREERS ||--o{ ROADMAPS : target
    USERS ||--o{ ROADMAPS : owns
    ROADMAPS ||--o{ ROADMAP_PHASES : contains
    ROADMAP_PHASES ||--o{ ROADMAP_TASKS : contains
    USERS ||--o{ TASK_PROGRESS : tracks
    ROADMAP_TASKS ||--o{ TASK_PROGRESS : records
    PROJECTS ||--o{ PROJECT_SKILLS : maps
    SKILLS ||--o{ PROJECT_SKILLS : supports
    USERS ||--o{ USER_PROJECTS : builds
    PROJECTS ||--o{ USER_PROJECTS : selected
```

## 4. Important constraints

- Use UUIDs or another consistent primary-key strategy.
- Add foreign keys for all relationships.
- Add uniqueness constraints to email, career slug, skill name and project slug.
- Use database check constraints for proficiency range and non-negative hours.
- Use transactions when submitting assessments and updating progress.
- Preserve previous roadmap versions.
- Store timestamps in UTC.
- Derive ownership from authenticated user context.

## 5. Recommended indexes

- `users(email)`
- `student_skills(user_id, skill_id)`
- `career_skills(career_id, skill_id)`
- `career_goals(user_id, status)`
- `assessment_attempts(user_id, started_at)`
- `roadmaps(user_id, career_id, version)`
- `roadmap_tasks(phase_id, sequence)`
- `task_progress(user_id, status)`
- `ai_generations(user_id, created_at)`

## 6. Seed data

Maintain version-controlled seed data for:
- Initial technology careers
- Skills and categories
- Career-to-skill requirements
- Assessment questions
- Project catalog and project-to-skill mappings

Seed scripts should be idempotent: running them again should not create duplicates.
