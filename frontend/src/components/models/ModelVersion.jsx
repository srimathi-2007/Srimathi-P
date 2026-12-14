import { formatDateTime, formatMetricValue, shortRunId, titleCase } from "../../utils/formatters";

const STAGES = ["None", "Staging", "Production", "Archived"];

export default function ModelVersion({ versions = [], onTransitionStage, updatingVersion }) {
  if (!versions.length) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
        No versions recorded yet for this model.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
          Model Versions & Stage Governance
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4">Version</th>
              <th className="py-3 px-4">Algorithm</th>
              <th className="py-3 px-4">Source Run</th>
              <th className="py-3 px-4 text-right">Score</th>
              <th className="py-3 px-4">Stage</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4 text-right">Transition</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {versions.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  v{v.version}
                </td>
                <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300">
                  {titleCase(v.algorithm)}
                </td>
                <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {shortRunId(v.run_id)}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatMetricValue(v.accuracy_or_score)}{" "}
                  <span className="text-[11px] text-slate-400 font-sans">({v.metric_name})</span>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-block text-xs font-medium px-2 py-0.5 rounded-md border ${
                      v.stage === "Production"
                        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                        : v.stage === "Staging"
                        ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {v.stage}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {formatDateTime(v.created_at)}
                </td>
                <td className="py-3 px-4 text-right">
                  <select
                    aria-label={`Stage for version ${v.version}`}
                    value={v.stage}
                    disabled={updatingVersion === v.version}
                    onChange={(e) => onTransitionStage(v.version, e.target.value)}
                    className="px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
