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

export default function LossChart({ regressionData = [], durationData = [] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="mb-4">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Regression Error Metrics (RMSE & MAE)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Lower error values indicate tighter housing price predictions
          </p>
        </div>
        <div className="h-64 w-full">
          {regressionData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regressionData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                <XAxis dataKey="run_name" tick={{ fontSize: 11, fill: "#94A3B8" }} />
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
                <Bar dataKey="rmse" name="RMSE" fill="#EF4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="mae" name="MAE" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              No regression runs recorded yet.
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="mb-4">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Training Duration by Run (Seconds)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Wall-clock execution time captured per MLflow run
          </p>
        </div>
        <div className="h-64 w-full">
          {durationData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={durationData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                <XAxis dataKey="run_name" tick={{ fontSize: 11, fill: "#94A3B8" }} />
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
                <Bar dataKey="execution_time_sec" name="Duration (s)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              No execution duration metrics available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
