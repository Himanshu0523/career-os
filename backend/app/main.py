from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.health import router as health_router
from app.api.v1.auth import router as auth_router
from app.api.v1.api import api_router
from app.core.config import settings
from app.core.database import SessionLocal
from app.seed_system_design import seed_system_design_prompts


@asynccontextmanager
async def lifespan(app: FastAPI):
    db = SessionLocal()
    try:
        seed_system_design_prompts(db)
    finally:
        db.close()
    yield


app = FastAPI(
    lifespan=lifespan,
    title=settings.APP_NAME,
    description="AI-Powered Career Development Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix=settings.API_V1_PREFIX)
app.include_router(auth_router, prefix=settings.API_V1_PREFIX)
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/")
async def root():
    return {
        "message": "Welcome to CareerOS API",
        "status": "running",
    }
    
# python -m uvicorn app.main:app --reload