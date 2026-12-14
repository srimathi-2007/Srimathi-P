import { Link } from "react-router-dom";
import { ArrowRight, Box } from "lucide-react";
import { formatDateTime, formatMetricValue, titleCase } from "../../utils/formatters";

const STAGE_CLASSES = {
  Production: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  Staging: "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  Archived: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  None: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700",
};

export default function ModelCard({ model }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Box className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <Link
                to={`/models/${encodeURIComponent(model.name)}`}
                className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 block truncate"
              >
                {model.name}
              </Link>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {titleCase(model.task_type)} · v{model.latest_version}
              </span>
            </div>
          </div>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-md border shrink-0 ${
              STAGE_CLASSES[model.current_stage] || STAGE_CLASSES.None
            }`}
          >
            {model.current_stage}
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {model.description || "Registered MLflow model artifact."}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
        <div>
          <span className="text-slate-500 dark:text-slate-400 block">
            {titleCase(model.best_metric_name)}
          </span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
            {formatMetricValue(model.best_metric_value)}
          </span>
        </div>
        <div className="text-right">
          <span className="text-slate-500 dark:text-slate-400 block">Created</span>
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
            {formatDateTime(model.created_at)}
          </span>
        </div>
        <Link
          to={`/models/${encodeURIComponent(model.name)}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
        >
          Details
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
