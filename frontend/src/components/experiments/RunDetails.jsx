import { Award, Clock, Download, FileCode2, Tag, Terminal } from "lucide-react";
import { modelService } from "../../services/modelService";
import { formatBytes, formatDateTime, formatMetricValue, titleCase } from "../../utils/formatters";

export default function RunDetails({ run, onRegisterClick }) {
  if (!run) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
        Select an experiment run to inspect its parameters, metrics, artifacts, and training logs.
      </div>
    );
  }

  const paramEntries = Object.entries(run.parameters || {});
  const metricEntries = Object.entries(run.metrics || {});
  const tagEntries = Object.entries(run.tags || {});

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">
                {run.run_name}
              </h3>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-md border ${
                  run.status === "FINISHED"
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                    : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                }`}
              >
                {run.status}
              </span>
            </div>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 break-all">
              Run ID: {run.run_id} · Experiment: {run.experiment_name}
            </p>
          </div>

          {onRegisterClick && (
            <button
              type="button"
              onClick={() => onRegisterClick(run)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              Register in MLflow Registry
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Algorithm</span>
            <span className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 block">
              {titleCase(run.algorithm)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Dataset</span>
            <span className="font-mono text-slate-900 dark:text-slate-100 mt-0.5 block">
              {run.dataset_name}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Start / End Time</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 mt-0.5 block">
              {formatDateTime(run.start_time)} → {formatDateTime(run.end_time)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Execution Duration</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {formatMetricValue(run.execution_time_sec, 3)}s
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-3">
            Evaluation Metrics
          </h4>
          {metricEntries.length ? (
            <div className="grid grid-cols-2 gap-3">
              {metricEntries.map(([key, val]) => (
                <div
                  key={key}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{titleCase(key)}</p>
                  <p className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {formatMetricValue(val)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">No metrics logged.</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-3">
            Hyperparameters & Tags
          </h4>
          <div className="space-y-3">
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-lg overflow-hidden">
              {paramEntries.map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between px-3 py-2 text-xs bg-slate-50/50 dark:bg-slate-800/40"
                >
                  <span className="font-mono text-slate-600 dark:text-slate-400">{k}</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-slate-100">{String(v)}</span>
                </div>
              ))}
            </div>

            {tagEntries.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {tagEntries.map(([k, v]) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono"
                  >
                    <Tag className="w-3 h-3 text-slate-400" />
                    {k}={String(v)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Logged Artifacts
            </h4>
            <span className="text-xs font-mono text-slate-400 truncate max-w-[240px]" title={run.artifact_uri}>
              {run.artifact_uri || "local"}
            </span>
          </div>
          {run.artifacts?.length ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-lg">
              {run.artifacts.map((art) => (
                <div key={art.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate">
                      {art.name}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {titleCase(art.artifact_type)} · {formatBytes(art.file_size_bytes)}
                    </p>
                  </div>
                  <a
                    href={modelService.getArtifactDownloadUrl(art.id)}
                    download={art.name}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 font-medium whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">No downloadable files attached.</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
            <Terminal className="w-4 h-4 text-slate-500" />
            Training Execution Logs
          </h4>
          <pre className="bg-slate-950 text-slate-200 text-xs font-mono p-3.5 rounded-lg overflow-x-auto max-h-56 leading-relaxed whitespace-pre-wrap">
            {run.logs_text || "No training stdout captured for this run."}
          </pre>
        </div>
      </div>
    </div>
  );
}
