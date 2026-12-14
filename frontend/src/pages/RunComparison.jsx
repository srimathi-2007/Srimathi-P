import { useEffect, useState } from "react";
import { GitCompare } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import RunComparisonPanel from "../components/experiments/RunComparison";
import { useFetch } from "../hooks/useFetch";
import { useNotification } from "../context/NotificationContext";
import { experimentService } from "../services/experimentService";
import { formatMetricValue, shortRunId, titleCase } from "../utils/formatters";

export default function RunComparison() {
  const [taskFilter, setTaskFilter] = useState("classification");
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);
  const { notify } = useNotification();

  const { data, loading, error, reload } = useFetch(
    () =>
      experimentService.listRuns({
        task_type: taskFilter !== "all" ? taskFilter : undefined,
      }),
    [taskFilter]
  );

  const runs = data?.items || [];

  useEffect(() => {
    if (runs.length >= 2) {
      const defaults = runs.slice(0, Math.min(3, runs.length)).map((r) => r.run_id);
      setSelectedIds(defaults);
      experimentService
        .compareRuns(defaults)
        .then(setComparison)
        .catch(() => {});
    } else {
      setSelectedIds([]);
      setComparison(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const toggleRun = (runId) => {
    setSelectedIds((prev) =>
      prev.includes(runId) ? prev.filter((id) => id !== runId) : [...prev, runId]
    );
  };

  const handleCompare = async () => {
    if (selectedIds.length < 2) {
      notify("Select at least 2 runs to compare.", "warning", "Selection Needed");
      return;
    }
    setComparing(true);
    try {
      const result = await experimentService.compareRuns(selectedIds);
      setComparison(result);
    } catch (err) {
      notify(err?.response?.data?.detail || "Comparison failed.", "error", "Comparison Error");
    } finally {
      setComparing(false);
    }
  };

  return (
    <MainLayout title="Model Comparison" breadcrumb="Platform / Comparison">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Model Run Comparison
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Compare multiple experiment runs across accuracy, precision, recall, F1, execution time, and parameters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Filter comparison runs by task type"
            value={taskFilter}
            onChange={(e) => setTaskFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          >
            <option value="classification">Classification Runs</option>
            <option value="regression">Regression Runs</option>
            <option value="clustering">Clustering Runs</option>
            <option value="all">All Task Types</option>
          </select>

          <button
            type="button"
            disabled={comparing || selectedIds.length < 2}
            onClick={handleCompare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <GitCompare className="w-4 h-4" />
            {comparing ? "Comparing..." : `Compare (${selectedIds.length})`}
          </button>
        </div>
      </div>

      {loading && <Loading message="Loading experiment runs for comparison..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
              Select runs to include in side-by-side analysis ({runs.length} available)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 w-10">Pick</th>
                    <th className="py-2.5 px-4">Run Name</th>
                    <th className="py-2.5 px-4">Experiment</th>
                    <th className="py-2.5 px-4">Algorithm</th>
                    <th className="py-2.5 px-4 text-right">Score</th>
                    <th className="py-2.5 px-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {runs.map((r) => {
                    const checked = selectedIds.includes(r.run_id);
                    return (
                      <tr
                        key={r.run_id}
                        onClick={() => toggleRun(r.run_id)}
                        className={`cursor-pointer transition-colors ${
                          checked
                            ? "bg-blue-50/50 dark:bg-blue-950/25"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <td className="py-2.5 px-4">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {}}
                            aria-label={`Select run ${r.run_name}`}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          {r.run_name}{" "}
                          <span className="font-mono text-xs text-slate-400 ml-1">
                            ({shortRunId(r.run_id)})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                          {r.experiment_name}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                          {titleCase(r.algorithm)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {formatMetricValue(r.primary_metric_value)}{" "}
                          <span className="text-[11px] text-slate-400 font-sans">
                            ({r.primary_metric_name})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                          {formatMetricValue(r.execution_time_sec, 3)}s
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <RunComparisonPanel comparison={comparison} />
        </div>
      )}
    </MainLayout>
  );
}
