

def generate_roadmap_content(gaps, duration_weeks, weekly_hours):
    priority_gaps = sorted(
        gaps,
        key=lambda item: (
            not item["is_required"],
            -item["gap_score"],
        ),
    )

    base, remainder = divmod(duration_weeks, 3)

    phase_durations = [
        base + (1 if index < remainder else 0)
        for index in range(3)
    ]

    phases = [
        {
            "title": "Foundation Building",
            "description": "Build fundamental knowledge for your target career.",
            "weeks": phase_durations[0],
            "tasks": [],
        },
        {
            "title": "Practical Skill Development",
            "description": "Strengthen skills through practical exercises.",
            "weeks": phase_durations[1],
            "tasks": [],
        },
        {
            "title": "Projects and Career Readiness",
            "description": "Apply your knowledge through realistic projects.",
            "weeks": phase_durations[2],
            "tasks": [],
        },
    ]

    for gap in priority_gaps:
        if gap["gap_score"] == 0:
            continue

        phase_index = 0 if gap["gap_score"] == 2 else 1

        phases[phase_index]["tasks"].append({
            "title": f"Improve {gap['skill_name']}",
            "description": gap["recommendation"],
            "estimated_hours": max(
                1,
                weekly_hours * gap["gap_score"],
            ),
            "resource_url": None,
        })

    for phase in phases:
        if not phase["tasks"]:
            phase["tasks"].append({
                "title": "Complete a practical career exercise",
                "description": phase["description"],
                "estimated_hours": max(1, weekly_hours),
                "resource_url": None,
            })

    return phases
