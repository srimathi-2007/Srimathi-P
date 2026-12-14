import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ExperimentForm from "../components/experiments/ExperimentForm";
import { useNotification } from "../context/NotificationContext";
import { experimentService } from "../services/experimentService";

export default function CreateExperiment() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { notify } = useNotification();

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const created = await experimentService.createExperiment(payload);
      notify(`Experiment '${created.name}' initialized in MLflow`, "success", "Experiment Created");
      navigate(`/experiments/${created.id}`);
    } catch (err) {
      notify(err?.response?.data?.detail || "Failed to create experiment.", "error", "Creation Error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout title="Create Experiment" breadcrumb="Experiments / New">
      <div className="max-w-3xl mx-auto space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Create New MLflow Experiment
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Define your problem domain and tags before launching Scikit-learn training runs.
          </p>
        </div>

        <ExperimentForm
          onSubmit={handleSubmit}
          submitting={submitting}
          onCancel={() => navigate("/experiments")}
        />
      </div>
    </MainLayout>
  );
}
