from ml_models.experiments.experiment_01_classification import run_classification_experiment
from ml_models.experiments.experiment_02_regression import run_regression_experiment
from ml_models.experiments.experiment_03_clustering import run_clustering_experiment


def execute_training_pipeline(task_type: str, **kwargs):
    if task_type == "classification":
        return run_classification_experiment(**kwargs)
    if task_type == "regression":
        return run_regression_experiment(**kwargs)
    if task_type == "clustering":
        return run_clustering_experiment(**kwargs)
    raise ValueError(f"Unsupported task type: {task_type}")
