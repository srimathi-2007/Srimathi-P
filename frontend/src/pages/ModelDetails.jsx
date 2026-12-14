import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Box } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import ModelVersion from "../components/models/ModelVersion";
import { useFetch } from "../hooks/useFetch";
import { useNotification } from "../context/NotificationContext";
import { modelService } from "../services/modelService";
import { formatDateTime, formatMetricValue, titleCase } from "../utils/formatters";

export default function ModelDetails() {
  const { name } = useParams();
  const decodedName = decodeURIComponent(name || "");
  const [updatingVersion, setUpdatingVersion] = useState(null);
  const { notify } = useNotification();

  const { data: model, loading, error, reload } = useFetch(
    () => modelService.getModel(decodedName),
    [decodedName]
  );

  const handleTransitionStage = async (version, nextStage) => {
    setUpdatingVersion(version);
    try {
      await modelService.transitionStage(decodedName, version, nextStage);
      notify(`Transitioned ${decodedName} v${version} to ${nextStage}`, "success", "Stage Updated");
      reload();
    } catch (err) {
      notify(err?.response?.data?.detail || "Stage update failed.", "error", "Update Error");
    } finally {
      setUpdatingVersion(null);
    }
  };

  return (
    <MainLayout title="Model Details" breadcrumb="Model Registry / Details">
      <div>
        <Link
          to="/registry"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Model Registry
        </Link>
      </div>

      {loading && <Loading message="Loading registered model lineage..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && model && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Box className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    {model.name}
                  </h2>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    {model.current_stage}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {model.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Latest Version</span>
                <span className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-slate-100">
                  v{model.latest_version}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">
                  Best {titleCase(model.best_metric_name)}
                </span>
                <span className="font-mono tabular-nums text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {formatMetricValue(model.best_metric_value)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Updated</span>
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 mt-1 block">
                  {formatDateTime(model.updated_at)}
                </span>
              </div>
            </div>
          </div>

          <ModelVersion
            versions={model.versions || []}
            onTransitionStage={handleTransitionStage}
            updatingVersion={updatingVersion}
          />
        </div>
      )}
    </MainLayout>
  );
}
