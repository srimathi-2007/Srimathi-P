from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class UserRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    role: str = Field(default="ML Engineer", max_length=50)
    organization: str = Field(default="StrataML Labs", max_length=120)


class UserLoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=1, max_length=128)


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    role: Optional[str] = Field(default=None, max_length=50)
    organization: Optional[str] = Field(default=None, max_length=120)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    role: str
    organization: str
    created_at: datetime


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ExperimentCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    description: str = Field(default="", max_length=2000)
    problem_type: str = Field(default="classification", pattern="^(classification|regression|clustering)$")
    tags: Dict[str, str] = Field(default_factory=dict)


class ExperimentResponse(BaseModel):
    id: int
    mlflow_experiment_id: Optional[str]
    name: str
    description: str
    problem_type: str
    status: str
    tags: Dict[str, Any] = Field(default_factory=dict)
    run_count: int = 0
    best_metric_name: Optional[str] = None
    best_metric_value: Optional[float] = None
    created_at: datetime
    updated_at: datetime


class ClassificationTrainRequest(BaseModel):
    experiment_id: Optional[int] = None
    experiment_name: Optional[str] = None
    algorithm: str = Field(default="random_forest", pattern="^(logistic_regression|random_forest|decision_tree)$")
    test_size: float = Field(default=0.2, ge=0.1, le=0.5)
    random_state: int = Field(default=42, ge=0, le=9999)
    n_estimators: int = Field(default=100, ge=10, le=500)
    max_depth: Optional[int] = Field(default=6, ge=1, le=50)
    c_param: float = Field(default=1.0, gt=0.0, le=100.0)


class RegressionTrainRequest(BaseModel):
    experiment_id: Optional[int] = None
    experiment_name: Optional[str] = None
    algorithm: str = Field(default="random_forest_regressor", pattern="^(linear_regression|random_forest_regressor)$")
    test_size: float = Field(default=0.2, ge=0.1, le=0.5)
    random_state: int = Field(default=42, ge=0, le=9999)
    n_estimators: int = Field(default=100, ge=10, le=500)
    max_depth: Optional[int] = Field(default=10, ge=1, le=50)


class ClusteringTrainRequest(BaseModel):
    experiment_id: Optional[int] = None
    experiment_name: Optional[str] = None
    n_clusters: int = Field(default=4, ge=2, le=12)
    n_samples: int = Field(default=600, ge=100, le=5000)
    random_state: int = Field(default=42, ge=0, le=9999)
    max_iter: int = Field(default=300, ge=50, le=1000)


class CompareRunsRequest(BaseModel):
    run_ids: List[str] = Field(..., min_length=2, max_length=12)


class RegisterModelRequest(BaseModel):
    run_id: str = Field(..., min_length=4, max_length=64)
    model_name: str = Field(..., min_length=2, max_length=160)
    description: str = Field(default="", max_length=2000)
    stage: str = Field(default="Staging", pattern="^(None|Staging|Production|Archived)$")


class StageTransitionRequest(BaseModel):
    stage: str = Field(..., pattern="^(None|Staging|Production|Archived)$")
