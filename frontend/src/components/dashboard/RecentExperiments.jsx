import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { formatDateTime, formatMetricValue, titleCase } from "../../utils/formatters";

export default function RecentExperiments({ experiments = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recent Experiments
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Latest tracked MLflow workspaces
          </p>
        </div>
        <Link
          to="/experiments"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {experiments.length === 0 ? (
        <p className="text-sm text-slate-500 py-6 text-center">No experiments created yet.</p>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {experiments.map((exp) => (
            <Link
              key={exp.id}
              to={`/experiments/${exp.id}`}
              className="flex items-center justify-between gap-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 -mx-2 rounded-lg transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {exp.name}
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <span>{titleCase(exp.problem_type)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{exp.run_count} runs</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateTime(exp.updated_at)}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {exp.best_metric_name || "Score"}
                </p>
                <p className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatMetricValue(exp.best_metric_value)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
