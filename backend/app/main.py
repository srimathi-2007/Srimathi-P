from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.routes import (
    analytics,
    artifacts,
    auth,
    dashboard,
    datasets,
    experiments,
    metrics,
    models,
    monitoring,
    registry,
    reports,
    runs,
)
from backend.app.core.config import settings
from backend.app.core.logging import logger
from backend.app.database.connection import Base, SessionLocal, engine
from backend.app.database.seed import seed_initial_platform_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing StrataML database schema...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_platform_data(db)
    finally:
        db.close()
    yield
    logger.info("Shutting down StrataML backend.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Centralized MLflow Experiment Tracking, Model Registry, and MLOps Analytics API.",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(experiments.router)
app.include_router(runs.router)
app.include_router(metrics.router)
app.include_router(models.router)
app.include_router(registry.router)
app.include_router(analytics.router)
app.include_router(datasets.router)
app.include_router(artifacts.router)
app.include_router(reports.router)
app.include_router(monitoring.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "strataml-fastapi"}
