import { useState } from "react";
import { LayoutGrid, List, Plus } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import SearchBar from "../components/common/SearchBar";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import ModelCard from "../components/models/ModelCard";
import ModelTable from "../components/models/ModelTable";
import { useFetch } from "../hooks/useFetch";
import { useNotification } from "../context/NotificationContext";
import { modelService } from "../services/modelService";
import { experimentService } from "../services/experimentService";
import { formatMetricValue, shortRunId, titleCase } from "../utils/formatters";

export default function ModelRegistry() {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [modalOpen, setModalOpen] = useState(false);
  const [runId, setRunId] = useState("");
  const [modelName, setModelName] = useState("");
  const [stage, setStage] = useState("Staging");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { notify } = useNotification();

  const { data, loading, error, reload } = useFetch(
    () => modelService.listModels({ search: search || undefined }),
    [search]
  );

  const { data: runsData } = useFetch(() => experimentService.listRuns(), []);
  const models = data?.items || [];
  const availableRuns = runsData?.items || [];

  const handleOpenModal = () => {
    if (availableRuns.length && !runId) {
      setRunId(availableRuns[0].run_id);
    }
    setModalOpen(true);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!runId || !modelName.trim()) return;
    setSubmitting(true);
    try {
      await modelService.registerModel({
        run_id: runId,
        model_name: modelName.trim(),
        stage,
        description: description.trim(),
      });
      notify(`Registered '${modelName.trim()}' in MLflow Model Registry`, "success", "Model Registered");
      setModalOpen(false);
      setModelName("");
      setDescription("");
      reload();
    } catch (err) {
      notify(err?.response?.data?.detail || "Model registration failed.", "error", "Registry Error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout title="Model Registry" breadcrumb="Platform / Model Registry">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            MLflow Model Registry
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track versioned models, evaluation scores, and Production / Staging lifecycle transitions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Register Model
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search registered models by name or description..."
        />

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`p-1.5 rounded-md ${
              viewMode === "grid"
                ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                : "text-slate-500"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            aria-label="Table view"
            className={`p-1.5 rounded-md ${
              viewMode === "table"
                ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                : "text-slate-500"
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading && <Loading message="Loading registered MLflow models..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {models.map((m) => (
              <ModelCard key={m.id} model={m} />
            ))}
          </div>
        ) : (
          <ModelTable models={models} />
        )
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleRegister}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-4"
          >
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
              Register Model Version
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Source Experiment Run
              </label>
              <select
                required
                value={runId}
                onChange={(e) => setRunId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {availableRuns.map((r) => (
                  <option key={r.run_id} value={r.run_id}>
                    {r.run_name} — {titleCase(r.algorithm)} ({r.primary_metric_name}:{" "}
                    {formatMetricValue(r.primary_metric_value)}) [{shortRunId(r.run_id)}]
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Registry Model Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. iris_species_classifier"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Stage
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Staging">Staging</option>
                  <option value="Production">Production</option>
                  <option value="None">None</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Model Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Release notes and validation benchmark summary..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
              >
                {submitting ? "Registering..." : "Register Version"}
              </button>
            </div>
          </form>
        </div>
      )}
    </MainLayout>
  );
}
