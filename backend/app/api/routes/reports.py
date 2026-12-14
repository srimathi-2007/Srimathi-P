from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.services import report_service

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/experiments")
def get_experiments_report(db: Session = Depends(get_db)):
    return report_service.build_experiments_report_data(db)


@router.get("/export")
def export_experiments_report(
    format: str = Query(default="csv", pattern="^(csv|pdf)$"),
    db: Session = Depends(get_db),
):
    if format == "pdf":
        pdf_bytes = report_service.export_report_pdf(db)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=strataml_experiment_report.pdf"},
        )
    csv_bytes = report_service.export_report_csv(db)
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=strataml_experiment_report.csv"},
    )
