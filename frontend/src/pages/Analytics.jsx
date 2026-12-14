import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import AccuracyChart from "../components/analytics/AccuracyChart";
import LossChart from "../components/analytics/LossChart";
import PerformanceChart from "../components/analytics/PerformanceChart";
import { useFetch } from "../hooks/useFetch";
import { analyticsService } from "../services/analyticsService";
import { formatMetricValue, titleCase } from "../utils/formatters";

export default function Analytics() {
  const {
    data: metricsData,
    loading: metricsLoading,
    error: metricsError,
    reload: reloadMetrics,
  } = useFetch(() => analyticsService.getMetrics(), []);

  const { data: perfData, loading: perfLoading } = useFetch(
    () => analyticsService.getPerformance(),
    []
  );

  const loading = metricsLoading || perfLoading;

  return (
    <MainLayout title="Analytics" breadcrumb="Platform / Analytics">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Model Performance Analytics
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Accuracy, precision, recall, F1 trajectories, training durations, and estimator distributions.
        </p>
      </div>

      {loading && <Loading message="Aggregating MLflow metrics and run distributions..." />}
      {metricsError && <ErrorMessage message={metricsError} onRetry={reloadMetrics} />}

      {!loading && metricsData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <AccuracyChart data={metricsData.classification_trends || []} />
            <PerformanceChart data={perfData?.algorithm_distribution || []} />
          </div>

          <LossChart
            regressionData={metricsData.regression_trends || []}
            durationData={metricsData.duration_by_run || []}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-1">
                Experiment Activity Timeline
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Daily run throughput tracked in SQLite & MLflow
              </p>
              <div className="h-60 w-full">
                {(metricsData.activity_timeline || []).length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={metricsData.activity_timeline}
                      margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#94A3B8" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0F172A",
                          borderColor: "#1E293B",
                          borderRadius: "8px",
                          color: "#F8FAFC",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="runs"
                        name="Runs Executed"
                        stroke="#2563EB"
                        fill="#2563EB"
                        fillOpacity={0.18}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No activity timeline data available.
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                  Top-Performing Runs Leaderboard
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-4">Run</th>
                      <th className="py-2.5 px-4">Algorithm</th>
                      <th className="py-2.5 px-4 text-right">Metric</th>
                      <th className="py-2.5 px-4 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(perfData?.leaderboard || []).slice(0, 8).map((r) => (
                      <tr key={r.run_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          {r.run_name}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
