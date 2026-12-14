export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2 tabular-nums font-display">
          {value}
        </p>
        {hint && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 truncate">{hint}</p>
        )}
      </div>
      {Icon && (
        <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
          <Icon className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
