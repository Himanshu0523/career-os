from app.core.database import SessionLocal
from app.seed_system_design import seed_system_design_prompts


if __name__ == "__main__":
    with SessionLocal() as db:
        added = seed_system_design_prompts(db)
        print(f"Seeded {added} system design prompt(s).")