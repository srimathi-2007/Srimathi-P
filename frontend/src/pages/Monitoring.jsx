import { useState } from "react";
import { Activity, CheckCircle2, RefreshCw, Server, XCircle } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import StatCard from "../components/dashboard/StatCard";
import { useFetch } from "../hooks/useFetch";
import { analyticsService } from "../services/analyticsService";
import { formatDateTime, formatMetricValue, shortRunId, titleCase } from "../utils/formatters";

export default function Monitoring() {
  const [level, setLevel] = useState("ALL");

  const {
    data: statusData,
    loading: statusLoading,
    error: statusError,
    reload: reloadStatus,
  } = useFetch(() => analyticsService.getMonitoringStatus(), []);

  const { data: logsData, reload: reloadLogs } = useFetch(
    () => analyticsService.getMonitoringLogs({ level: level !== "ALL" ? level : undefined, limit: 40 }),
    [level]
  );

  const handleRefresh = () => {
    reloadStatus();
    reloadLogs();
  };

  return (
    <MainLayout title="Monitoring" breadcrumb="Platform / Monitoring">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Execution Monitoring & History
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track training execution outcomes, MLflow tracking server connectivity, and audit events.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {statusLoading && <Loading message="Checking training execution history..." />}
      {statusError && <ErrorMessage message={statusError} onRetry={handleRefresh} />}

      {!statusLoading && statusData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Running Experiments"
              value={statusData.counts?.running ?? 0}
              hint="Active worker threads"
              icon={Activity}
            />
            <StatCard
              label="Completed Runs"
              value={statusData.counts?.completed ?? 0}
              hint="Finished cleanly"
              icon={CheckCircle2}
            />
            <StatCard
              label="Failed Runs"
              value={statusData.counts?.failed ?? 0}
              hint="Zero unrecovered errors"
              icon={XCircle}
            />
            <StatCard
              label="MLflow Tracking Server"
              value={statusData.mlflow_server_reachable ? "Online" : "Local Store"}
              hint={`${statusData.database_engine} DB connected`}
              icon={Server}
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                Experiment Execution History
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4">Run</th>
                    <th className="py-2.5 px-4">Experiment</th>
                    <th className="py-2.5 px-4">Algorithm</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Score</th>
                    <th className="py-2.5 px-4 text-right">Duration</th>
                    <th className="py-2.5 px-4">Completed At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(statusData.recent_runs || []).map((r) => (
                    <tr key={r.run_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4">
                        <span className="font-medium text-slate-900 dark:text-slate-100 block">
                          {r.run_name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {shortRunId(r.run_id)}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                        {r.experiment_name}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                        {titleCase(r.algorithm)}
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-block font-medium px-2 py-0.5 rounded border ${
                            r.status === "FINISHED"
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                              : r.status === "FAILED"
                              ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
                              : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                        {formatMetricValue(r.primary_metric_value)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {formatMetricValue(r.execution_time_sec, 3)}s
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDateTime(r.end_time || r.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                Platform Event Audit Log
              </h3>
              <select
                aria-label="Filter logs by level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">All Levels</option>
                <option value="INFO">INFO</option>
                <option value="WARNING">WARNING</option>
                <option value="ERROR">ERROR</option>
              </select>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {(logsData?.items || []).map((log) => (
                <div key={log.id} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                        [{log.level}]
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {log.action}
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                      {log.details}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-slate-400 whitespace-nowrap shrink-0">
                    {formatDateTime(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
