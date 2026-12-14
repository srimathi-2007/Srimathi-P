import { Link } from "react-router-dom";
import { ExternalLink, Trash2 } from "lucide-react";
import { formatDateTime, formatMetricValue, titleCase } from "../../utils/formatters";

export default function ExperimentTable({ experiments = [], onDelete }) {
  if (!experiments.length) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No experiments match your current filters.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4">Experiment</th>
              <th className="py-3 px-4">Task Type</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Runs</th>
              <th className="py-3 px-4 text-right">Best Metric</th>
              <th className="py-3 px-4">Last Updated</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {experiments.map((exp) => (
              <tr
                key={exp.id}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="py-3 px-4 max-w-md">
                  <Link
                    to={`/experiments/${exp.id}`}
                    className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 block truncate"
                  >
                    {exp.name}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {exp.description || "—"}
                  </p>
                </td>
                <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {titleCase(exp.problem_type)}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span
                    className={`inline-block text-xs font-medium px-2 py-0.5 rounded-md border ${
                      exp.status === "Active"
                        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {exp.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {exp.run_count ?? 0}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {exp.best_metric_value != null ? (
                    <span className="text-blue-600 dark:text-blue-400 font-medium">
                      {formatMetricValue(exp.best_metric_value)}{" "}
                      <span className="text-[11px] text-slate-400 font-sans">
                        ({exp.best_metric_name})
                      </span>
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {formatDateTime(exp.updated_at)}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      to={`/experiments/${exp.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                    >
                      Details
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(exp)}
                        aria-label={`Delete ${exp.name}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
