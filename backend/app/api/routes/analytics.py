from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.services import analytics_service

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/metrics")
def analytics_metrics(db: Session = Depends(get_db)):
    return analytics_service.get_analytics_metrics(db)


@router.get("/performance")
def analytics_performance(db: Session = Depends(get_db)):
    return analytics_service.get_performance_leaderboard(db)
