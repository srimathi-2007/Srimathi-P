import { useState } from "react";
import { FlaskConical, Plus } from "lucide-react";

export default function ExperimentForm({ onSubmit, submitting = false, onCancel }) {
  const [name, setName] = useState("");
  const [problemType, setProblemType] = useState("classification");
  const [description, setDescription] = useState("");
  const [ownerTag, setOwnerTag] = useState("mlops-team");
  const [datasetTag, setDatasetTag] = useState("iris");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      problem_type: problemType,
      description: description.trim(),
      tags: {
        team: ownerTag.trim() || "mlops",
        dataset: datasetTag.trim() || problemType,
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
    >
      <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <FlaskConical className="w-4 h-4" />
        </div>
        <div>
          <h2 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Experiment Configuration
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Creates a synchronized workspace in SQLAlchemy and the MLflow Tracking Server.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Experiment Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={160}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Iris Random Forest Tuning v2"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            ML Problem Type
          </label>
          <select
            value={problemType}
            onChange={(e) => {
              const next = e.target.value;
              setProblemType(next);
              setDatasetTag(
                next === "classification"
                  ? "iris"
                  : next === "regression"
                  ? "california_housing"
                  : "customer_segments"
              );
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="classification">Classification (Iris Dataset)</option>
            <option value="regression">Regression (California Housing)</option>
            <option value="clustering">Clustering (Customer Segments)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Description & Hypothesis
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Document the dataset preprocessing strategy, baseline models, and evaluation criteria..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Tag: Owner Team
          </label>
          <input
            type="text"
            value={ownerTag}
            onChange={(e) => setOwnerTag(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Tag: Target Dataset
          </label>
          <input
            type="text"
            value={datasetTag}
            onChange={(e) => setDatasetTag(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {submitting ? "Creating..." : "Create Experiment"}
        </button>
      </div>
    </form>
  );
}
