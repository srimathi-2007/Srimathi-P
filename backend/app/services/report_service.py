import csv
import io
from typing import Any, Dict, List

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy.orm import Session

from backend.app.database.models import Experiment, ExperimentRun, RegisteredModel
from backend.app.utils.helpers import format_run_dict


def build_experiments_report_data(db: Session) -> Dict[str, Any]:
    experiments = db.query(Experiment).order_by(Experiment.created_at.desc()).all()
    runs = db.query(ExperimentRun).order_by(ExperimentRun.created_at.desc()).all()
    models = db.query(RegisteredModel).order_by(RegisteredModel.created_at.desc()).all()

    formatted_runs = [format_run_dict(r) for r in runs]
    best_by_task: Dict[str, Dict[str, Any]] = {}
    for task in ["classification", "regression", "clustering"]:
        task_runs = [r for r in formatted_runs if r["task_type"] == task]
        if task_runs:
            best_by_task[task] = max(task_runs, key=lambda x: x["primary_metric_value"])

    return {
        "summary": {
            "total_experiments": len(experiments),
            "total_runs": len(runs),
            "total_registered_models": len(models),
        },
        "best_by_task": best_by_task,
        "runs": formatted_runs,
    }


def export_report_csv(db: Session) -> bytes:
    runs = db.query(ExperimentRun).order_by(ExperimentRun.created_at.desc()).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        [
            "Run ID",
            "Experiment",
            "Task Type",
            "Algorithm",
            "Dataset",
            "Primary Metric",
            "Primary Score",
            "Execution Time (s)",
            "Status",
            "Created At",
        ]
    )
    for r in runs:
        writer.writerow(
            [
                r.run_id,
                r.experiment.name if r.experiment else "",
                r.task_type,
                r.algorithm,
                r.dataset_name,
                r.primary_metric_name,
                f"{r.primary_metric_value:.4f}",
                f"{r.execution_time_sec:.4f}",
                r.status,
                r.created_at.isoformat() if r.created_at else "",
            ]
        )
    return output.getvalue().encode("utf-8")


def export_report_pdf(db: Session) -> bytes:
    report = build_experiments_report_data(db)
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, title="StrataML Experiment Comparison Report")
    styles = getSampleStyleSheet()
    elements: List[Any] = []

    elements.append(Paragraph("StrataML — MLflow Experiment Tracking Report", styles["Title"]))
    elements.append(Spacer(1, 10))
    summary = report["summary"]
    elements.append(
        Paragraph(
            f"Experiments: {summary['total_experiments']} | "
            f"Total Runs: {summary['total_runs']} | "
            f"Registered Models: {summary['total_registered_models']}",
            styles["Normal"],
        )
    )
    elements.append(Spacer(1, 14))

    table_data = [["Run Name", "Experiment", "Algorithm", "Metric", "Score", "Time (s)"]]
    for r in report["runs"][:25]:
        table_data.append(
            [
                r["run_name"][:24],
                r["experiment_name"][:24],
                r["algorithm"][:22],
                r["primary_metric_name"],
                f"{r['primary_metric_value']:.4f}",
                f"{r['execution_time_sec']:.3f}",
            ]
        )

    table = Table(table_data, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0F172A")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
                ("PADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    elements.append(table)
    doc.build(elements)
    return buffer.getvalue()
