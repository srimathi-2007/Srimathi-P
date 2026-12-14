import { Award } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMetricValue, shortRunId, titleCase } from "../../utils/formatters";

const BAR_COLORS = ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];

export default function RunComparison({ comparison }) {
  if (!comparison || !comparison.runs?.length) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Select at least 2 runs above and click Compare Runs to inspect metrics and parameter diffs.
      </div>
    );
  }

  const { runs, parameter_keys = [], metric_keys = [], parameter_diffs = {}, best_run_id } = comparison;

  const chartData = runs.map((r) => ({
    name: r.run_name,
    ...r.metrics,
    execution_time_sec: r.execution_time_sec,
  }));

  const chartMetricKeys = metric_keys.filter((k) => k !== "inertia").slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Best-Performing Candidate
            </p>
            <p className="text-sm font-display font-bold text-slate-900 dark:text-slate-100">
              {titleCase(comparison.best_algorithm)} ({shortRunId(best_run_id)})
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {titleCase(comparison.best_metric_name)}
          </p>
          <p className="font-mono tabular-nums text-lg font-bold text-emerald-700 dark:text-emerald-300">
            {formatMetricValue(comparison.best_metric_value)}
          </p>
        </div>
      </div>

      {chartMetricKeys.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-4">
            Evaluation Metrics Comparison
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94A3B8" }} />
                <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    borderColor: "#1E293B",
                    borderRadius: "8px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                {chartMetricKeys.map((mk, idx) => (
                  <Bar
                    key={mk}
                    dataKey={mk}
                    name={titleCase(mk)}
                    fill={BAR_COLORS[idx % BAR_COLORS.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Side-by-Side Run Matrix & Parameter Differences
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 font-medium">Attribute</th>
                {runs.map((r) => (
                  <th key={r.run_id} className="py-2.5 px-4 font-medium">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-900 dark:text-slate-100 font-semibold">
                        {r.run_name}
                      </span>
                      {r.run_id === best_run_id && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                          BEST
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400 mt-0.5">
                      {shortRunId(r.run_id)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-600 dark:text-slate-300">Algorithm</td>
                {runs.map((r) => (
                  <td key={r.run_id} className="py-2.5 px-4 text-slate-900 dark:text-slate-100">
                    {titleCase(r.algorithm)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-600 dark:text-slate-300">Execution Time</td>
                {runs.map((r) => (
                  <td key={r.run_id} className="py-2.5 px-4 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMetricValue(r.execution_time_sec, 3)}s
                  </td>
                ))}
              </tr>
              {metric_keys.map((mk) => (
                <tr key={mk} className="bg-blue-50/20 dark:bg-blue-950/10">
                  <td className="py-2.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                    Metric: {titleCase(mk)}
                  </td>
                  {runs.map((r) => (
                    <td key={r.run_id} className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {r.metrics?.[mk] !== undefined ? formatMetricValue(r.metrics[mk]) : "—"}
                    </td>
                  ))}
                </tr>
              ))}
              {parameter_keys.map((pk) => {
                const diff = parameter_diffs[pk]?.differs;
                return (
                  <tr
                    key={pk}
                    className={diff ? "bg-amber-50/40 dark:bg-amber-950/20" : ""}
                  >
                    <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400">
                      Param: {pk}
                      {diff && (
                        <span className="ml-2 text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-300">
                          (Differs)
                        </span>
                      )}
                    </td>
                    {runs.map((r) => (
                      <td key={r.run_id} className="py-2.5 px-4 font-mono text-slate-900 dark:text-slate-100">
                        {r.parameters?.[pk] !== undefined ? String(r.parameters[pk]) : "—"}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
