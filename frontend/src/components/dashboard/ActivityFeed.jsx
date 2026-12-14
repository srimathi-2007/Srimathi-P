import { formatDateTime } from "../../utils/formatters";

export default function ActivityFeed({ items = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Recent Activity
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Audit log of runs, models, and dataset events
        </p>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 py-6 text-center">No recent activity logged.</p>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((item) => (
            <div key={item.id} className="py-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.action}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                  {item.details}
                </p>
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                {formatDateTime(item.created_at)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
