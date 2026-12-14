import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-auto px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-4">
      <span>StrataML Experiment Tracking Platform</span>
      <div className="flex items-center gap-4">
        <Link to="/experiments" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
          Experiments
        </Link>
        <Link to="/registry" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
          Registry
        </Link>
        <Link to="/reports" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
          Reports
        </Link>
      </div>
    </footer>
  );
}
