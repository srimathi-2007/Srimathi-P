import { Download, FileSpreadsheet, FileText } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import { useFetch } from "../hooks/useFetch";
import { analyticsService } from "../services/analyticsService";
import { formatDateTime, formatMetricValue, shortRunId, titleCase } from "../utils/formatters";

export default function Reports() {
  const { data, loading, error, reload } = useFetch(
    () => analyticsService.getReportsSummary(),
    []
  );

  const summary = data?.summary || {};
  const bestByTask = data?.best_by_task || {};
  const runs = data?.runs || [];

  return (
    <MainLayout title="Reports" breadcrumb="Platform / Reports">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Experiment Reports & Exports
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Download formatted CSV spreadsheets and executive PDF benchmark summaries of all MLflow runs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={analyticsService.getExportUrl("csv")}
            download="strataml_experiment_report.csv"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Download CSV
          </a>
          <a
            href={analyticsService.getExportUrl("pdf")}
            download="strataml_experiment_report.pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </a>
        </div>
      </div>

      {loading && <Loading message="Compiling experiment benchmark report..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {["classification", "regression", "clustering"].map((task) => {
              const best = bestByTask[task];
              return (
                <div
                  key={task}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Best {titleCase(task)} Model
                    </span>
                    <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  {best ? (
                    <>
                      <p className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                        {titleCase(best.algorithm)}
                      </p>
                      <p className="font-mono tabular-nums text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        {formatMetricValue(best.primary_metric_value)}{" "}
                        <span className="text-xs font-sans font-normal text-slate-500">
                          {best.primary_metric_name}
                        </span>
                      </p>
                      <p className="text-xs font-mono text-slate-400 truncate">
                        {best.experiment_name} · {shortRunId(best.run_id)}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">No runs logged yet.</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                Complete Run Ledger ({summary.total_runs || runs.length} Runs)
              </h3>
              <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {summary.total_experiments || 0} Experiments · {summary.total_registered_models || 0} Models
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4">Run Name</th>
                    <th className="py-2.5 px-4">Experiment</th>
                    <th className="py-2.5 px-4">Task</th>
                    <th className="py-2.5 px-4">Algorithm</th>
                    <th className="py-2.5 px-4 text-right">Primary Score</th>
                    <th className="py-2.5 px-4 text-right">Time</th>
                    <th className="py-2.5 px-4">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {runs.map((r) => (
                    <tr key={r.run_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                        {r.run_name}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                        {r.experiment_name}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                        {titleCase(r.task_type)}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                        {titleCase(r.algorithm)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                        {formatMetricValue(r.primary_metric_value)}{" "}
                        <span className="text-[10px] text-slate-400 font-sans">
                          ({r.primary_metric_name})
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {formatMetricValue(r.execution_time_sec, 3)}s
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDateTime(r.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
