import { Activity, Award, Box, FlaskConical, GitCompare, Layers, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import StatCard from "../components/dashboard/StatCard";
import ExperimentChart from "../components/dashboard/ExperimentChart";
import MetricsChart from "../components/dashboard/MetricsChart";
import RecentExperiments from "../components/dashboard/RecentExperiments";
import ActivityFeed from "../components/dashboard/ActivityFeed";
import { useFetch } from "../hooks/useFetch";
import { experimentService } from "../services/experimentService";
import { formatMetricValue, titleCase } from "../utils/formatters";

export default function Dashboard() {
  const {
    data: stats,
    loading: statsLoading,
    error: statsError,
    reload: reloadStats,
  } = useFetch(() => experimentService.getDashboardStats(), []);

  const { data: activityData } = useFetch(() => experimentService.getRecentActivity(12), []);

  return (
    <MainLayout title="Main Overview" breadcrumb="Platform / Overview">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            MLOps Experiment Overview
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Centralized tracking for Scikit-learn training runs, metrics, and registered models.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <GitCompare className="w-4 h-4" />
            Compare Runs
          </Link>
          <Link
            to="/experiments/new"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Experiment
          </Link>
        </div>
      </div>

      {statsLoading && <Loading message="Loading overview metrics from MLflow & SQLite..." />}
      {statsError && <ErrorMessage message={statsError} onRetry={reloadStats} />}

      {!statsLoading && stats && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <StatCard
              label="Total Experiments"
              value={stats.total_experiments}
              hint={`${stats.active_experiments} active workspaces`}
              icon={FlaskConical}
            />
            <StatCard
              label="Experiment Runs"
              value={stats.total_runs}
              hint="Tracked via MLflow"
              icon={Layers}
            />
            <StatCard
              label="Registered Models"
              value={stats.total_registered_models}
              hint="MLflow Model Registry"
              icon={Box}
            />
            <StatCard
              label="Best Model Accuracy"
              value={`${(stats.best_model_accuracy * 100).toFixed(2)}%`}
              hint="Iris Classification"
              icon={Award}
            />
            <StatCard
              label="Active Experiments"
              value={stats.active_experiments}
              hint={
                stats.best_run
                  ? `Top: ${titleCase(stats.best_run.algorithm)} (${formatMetricValue(stats.best_run.primary_metric_value)})`
                  : "Ready for training"
              }
              icon={Activity}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ExperimentChart data={stats.performance_chart || []} />
            <MetricsChart data={stats.weekly_activity || []} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <RecentExperiments experiments={stats.recent_experiments || []} />
            <ActivityFeed items={activityData?.items || []} />
          </div>
        </>
      )}
    </MainLayout>
  );
}
