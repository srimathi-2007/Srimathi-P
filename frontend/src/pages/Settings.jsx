import { Moon, Server, Sun } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import { useTheme } from "../context/ThemeContext";
import { useFetch } from "../hooks/useFetch";
import { analyticsService } from "../services/analyticsService";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { data: statusData } = useFetch(() => analyticsService.getMonitoringStatus(), []);

  return (
    <MainLayout title="Settings" breadcrumb="Platform / Settings">
      <div className="max-w-3xl space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Workspace Settings
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Configure interface appearance and review active MLflow Tracking & Database endpoints.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Appearance Mode
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
                theme === "light"
                  ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/30"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Light Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  High-contrast daylight SaaS workspace
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
                theme === "dark"
                  ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/30"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <Moon className="w-5 h-5 text-indigo-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Dark Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Slate studio theme for deep analysis
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
              Runtime Configuration
            </h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-slate-500 dark:text-slate-400">MLflow Tracking URI</span>
              <span className="font-mono text-slate-900 dark:text-slate-100">
                {statusData?.mlflow_tracking_uri || "http://127.0.0.1:5000"}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-slate-500 dark:text-slate-400">Database Engine</span>
              <span className="font-mono text-slate-900 dark:text-slate-100">
                {statusData?.database_engine || "SQLite"} (PostgreSQL-ready via DATABASE_URL)
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-slate-500 dark:text-slate-400">MLflow Server Reachability</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {statusData?.mlflow_server_reachable ? "Connected" : "Fallback Local Store"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
