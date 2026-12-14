import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { formatDateTime, formatMetricValue, titleCase } from "../../utils/formatters";

const STAGE_STYLES = {
  Production: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  Staging: "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  Archived: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  None: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700",
};

export default function ModelTable({ models = [] }) {
  if (!models.length) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No registered models found. Register any trained experiment run to add it here.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4">Model Name</th>
              <th className="py-3 px-4">Latest Version</th>
              <th className="py-3 px-4">Stage</th>
              <th className="py-3 px-4">Task</th>
              <th className="py-3 px-4 text-right">Best Score</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {models.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-4 max-w-xs">
                  <Link
                    to={`/models/${encodeURIComponent(m.name)}`}
                    className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 block truncate"
                  >
                    {m.name}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {m.description || "—"}
                  </p>
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                  v{m.latest_version}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span
                    className={`inline-block text-xs font-medium px-2 py-0.5 rounded-md border ${
                      STAGE_STYLES[m.current_stage] || STAGE_STYLES.None
                    }`}
                  >
                    {m.current_stage}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
                  {titleCase(m.task_type)}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatMetricValue(m.best_metric_value)}{" "}
                  <span className="text-[11px] text-slate-400 font-sans">({m.best_metric_name})</span>
                </td>
                <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {formatDateTime(m.created_at)}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <Link
                    to={`/models/${encodeURIComponent(m.name)}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                  >
                    Inspect
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
