import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function PerformanceChart({ data = [] }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
      <div className="mb-4">
        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
          Algorithm Score Distribution
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Average vs. maximum primary evaluation scores grouped by Scikit-learn estimator
        </p>
      </div>
      <div className="h-72 w-full">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
              <XAxis dataKey="algorithm" tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <YAxis domain={[0, 1]} tick={{ fontSize: 12, fill: "#94A3B8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#1E293B",
                  borderRadius: "8px",
                  color: "#F8FAFC",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="avg_score" name="Avg Score" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="max_score" name="Peak Score" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            No algorithm distribution data available.
          </div>
        )}
      </div>
    </div>
  );
}
