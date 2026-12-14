import { Link } from "react-router-dom";
import { ArrowRight, FlaskConical, Play, Trash2 } from "lucide-react";
import { formatDateTime, formatMetricValue, titleCase } from "../../utils/formatters";

export default function ExperimentCard({ experiment, onDelete }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <Link
                to={`/experiments/${experiment.id}`}
                className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 block truncate"
              >
                {experiment.name}
              </Link>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {titleCase(experiment.problem_type)}
              </span>
            </div>
          </div>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-md border shrink-0 ${
              experiment.status === "Active"
                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            {experiment.status}
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {experiment.description || "MLflow experiment tracking workspace."}
        </p>
      </div>

      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Runs</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {experiment.run_count ?? 0}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400 truncate">
              {experiment.best_metric_name ? titleCase(experiment.best_metric_name) : "Best Score"}
            </p>
            <p className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
              {experiment.best_metric_value != null ? formatMetricValue(experiment.best_metric_value) : "—"}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Updated</p>
            <p className="font-mono tabular-nums text-slate-700 dark:text-slate-300 mt-0.5 truncate">
              {formatDateTime(experiment.updated_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Link
            to={`/experiments/${experiment.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            Open & Run Models
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(experiment)}
              title="Delete experiment"
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
