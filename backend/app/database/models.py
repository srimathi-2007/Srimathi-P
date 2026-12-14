from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from backend.app.database.connection import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="ML Engineer", nullable=False)
    organization = Column(String(120), default="StrataML Labs", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    experiments = relationship("Experiment", back_populates="owner")
    activity_logs = relationship("ActivityLog", back_populates="user")


class Experiment(Base):
    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True, index=True)
    mlflow_experiment_id = Column(String(64), unique=True, nullable=True, index=True)
    name = Column(String(160), unique=True, nullable=False, index=True)
    description = Column(Text, default="", nullable=False)
    problem_type = Column(String(50), default="classification", nullable=False)
    status = Column(String(32), default="Active", nullable=False)
    tags_json = Column(Text, default="{}", nullable=False)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    owner = relationship("User", back_populates="experiments")
    runs = relationship("ExperimentRun", back_populates="experiment", cascade="all, delete-orphan")


class ExperimentRun(Base):
    __tablename__ = "experiment_runs"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(String(64), unique=True, nullable=False, index=True)
    experiment_id = Column(Integer, ForeignKey("experiments.id", ondelete="CASCADE"), nullable=False, index=True)
    run_name = Column(String(160), nullable=False)
    algorithm = Column(String(120), nullable=False)
    task_type = Column(String(50), nullable=False)
    dataset_name = Column(String(160), nullable=False)
    status = Column(String(32), default="FINISHED", nullable=False)
    execution_time_sec = Column(Float, default=0.0, nullable=False)
    primary_metric_name = Column(String(64), default="accuracy", nullable=False)
    primary_metric_value = Column(Float, default=0.0, nullable=False)
    tags_json = Column(Text, default="{}", nullable=False)
    logs_text = Column(Text, default="", nullable=False)
    artifact_uri = Column(String(512), default="", nullable=False)
    start_time = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    end_time = Column(DateTime(timezone=True), default=utcnow, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    experiment = relationship("Experiment", back_populates="runs")
    parameters = relationship("Parameter", back_populates="run", cascade="all, delete-orphan")
    metrics = relationship("Metric", back_populates="run", cascade="all, delete-orphan")
    artifacts = relationship("Artifact", back_populates="run", cascade="all, delete-orphan")


class Parameter(Base):
    __tablename__ = "parameters"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("experiment_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    key = Column(String(120), nullable=False)
    value = Column(String(255), nullable=False)

    run = relationship("ExperimentRun", back_populates="parameters")


class Metric(Base):
    __tablename__ = "metrics"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("experiment_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    key = Column(String(120), nullable=False, index=True)
    value = Column(Float, nullable=False)
    step = Column(Integer, default=0, nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    run = relationship("ExperimentRun", back_populates="metrics")


class RegisteredModel(Base):
    __tablename__ = "registered_models"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), unique=True, nullable=False, index=True)
    description = Column(Text, default="", nullable=False)
    task_type = Column(String(50), default="classification", nullable=False)
    latest_version = Column(Integer, default=1, nullable=False)
    current_stage = Column(String(32), default="Staging", nullable=False)
    best_metric_name = Column(String(64), default="accuracy", nullable=False)
    best_metric_value = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    versions = relationship("ModelVersion", back_populates="model", cascade="all, delete-orphan")


class ModelVersion(Base):
    __tablename__ = "model_versions"

    id = Column(Integer, primary_key=True, index=True)
    model_id = Column(Integer, ForeignKey("registered_models.id", ondelete="CASCADE"), nullable=False, index=True)
    version = Column(Integer, nullable=False)
    run_id = Column(String(64), nullable=False, index=True)
    mlflow_model_uri = Column(String(512), default="", nullable=False)
    stage = Column(String(32), default="Staging", nullable=False)
    accuracy_or_score = Column(Float, default=0.0, nullable=False)
    metric_name = Column(String(64), default="accuracy", nullable=False)
    algorithm = Column(String(120), default="", nullable=False)
    description = Column(Text, default="", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    model = relationship("RegisteredModel", back_populates="versions")


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    file_size_bytes = Column(Integer, default=0, nullable=False)
    row_count = Column(Integer, default=0, nullable=False)
    column_count = Column(Integer, default=0, nullable=False)
    missing_values_count = Column(Integer, default=0, nullable=False)
    columns_json = Column(Text, default="[]", nullable=False)
    missing_summary_json = Column(Text, default="{}", nullable=False)
    preview_json = Column(Text, default="[]", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class Artifact(Base):
    __tablename__ = "artifacts"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("experiment_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    mlflow_run_id = Column(String(64), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    artifact_type = Column(String(64), default="model", nullable=False)
    file_path = Column(String(512), nullable=False)
    file_size_bytes = Column(Integer, default=0, nullable=False)
    metadata_json = Column(Text, default="{}", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    run = relationship("ExperimentRun", back_populates="artifacts")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(120), nullable=False)
    entity_type = Column(String(64), nullable=False)
    entity_id = Column(String(64), nullable=True)
    level = Column(String(24), default="INFO", nullable=False)
    details = Column(Text, default="", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="activity_logs")
