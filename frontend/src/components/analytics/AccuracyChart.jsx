import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function AccuracyChart({ data = [] }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
      <div className="mb-4">
        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
          Classification Metrics Trend (Accuracy, Precision, Recall, F1)
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Chronological trajectory across Iris classification runs
        </p>
      </div>
      <div className="h-72 w-full">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
              <XAxis dataKey="run_name" tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <YAxis domain={[0.7, 1.02]} tick={{ fontSize: 12, fill: "#94A3B8" }} />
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
              <Line type="monotone" dataKey="accuracy" name="Accuracy" stroke="#2563EB" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="precision" name="Precision" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="recall" name="Recall" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="f1_score" name="F1 Score" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            Train a classification run to populate accuracy trends.
          </div>
        )}
      </div>
    </div>
  );
}
