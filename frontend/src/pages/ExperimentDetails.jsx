import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Award, Play } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import RunDetails from "../components/experiments/RunDetails";
import { useFetch } from "../hooks/useFetch";
import { useNotification } from "../context/NotificationContext";
import { experimentService } from "../services/experimentService";
import { modelService } from "../services/modelService";
import { formatDateTime, formatMetricValue, shortRunId, titleCase } from "../utils/formatters";

export default function ExperimentDetails() {
  const { id } = useParams();
  const { notify } = useNotification();
  const { data: experiment, loading, error, reload } = useFetch(
    () => experimentService.getExperiment(id),
    [id]
  );

  const [selectedRun, setSelectedRun] = useState(null);
  const [training, setTraining] = useState(false);

  // Training form controls
  const [clfAlgo, setClfAlgo] = useState("random_forest");
  const [regAlgo, setRegAlgo] = useState("random_forest_regressor");
  const [nEstimators, setNEstimators] = useState(120);
  const [maxDepth, setMaxDepth] = useState(6);
  const [cParam, setCParam] = useState(1.0);
  const [nClusters, setNClusters] = useState(4);
  const [testSize, setTestSize] = useState(0.2);

  // Register modal state
  const [registerRun, setRegisterRun] = useState(null);
  const [modelName, setModelName] = useState("");
  const [modelStage, setModelStage] = useState("Staging");
  const [modelDesc, setModelDesc] = useState("");
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    if (experiment?.runs?.length) {
      setSelectedRun((prev) => {
        if (prev && experiment.runs.some((r) => r.run_id === prev.run_id)) {
          return experiment.runs.find((r) => r.run_id === prev.run_id);
        }
        return experiment.runs[0];
      });
    } else {
      setSelectedRun(null);
    }
  }, [experiment]);

  const handleTrain = async (e) => {
    e.preventDefault();
    if (!experiment) return;
    setTraining(true);
    try {
      let run;
      if (experiment.problem_type === "classification") {
        run = await experimentService.trainClassification({
          experiment_id: experiment.id,
          algorithm: clfAlgo,
          test_size: Number(testSize),
          n_estimators: Number(nEstimators),
          max_depth: Number(maxDepth),
          c_param: Number(cParam),
        });
      } else if (experiment.problem_type === "regression") {
        run = await experimentService.trainRegression({
          experiment_id: experiment.id,
          algorithm: regAlgo,
          test_size: Number(testSize),
          n_estimators: Number(nEstimators),
          max_depth: Number(maxDepth),
        });
      } else {
        run = await experimentService.trainClustering({
          experiment_id: experiment.id,
          n_clusters: Number(nClusters),
          n_samples: 600,
        });
      }
      notify(
        `${titleCase(run.algorithm)} completed (${run.primary_metric_name}=${formatMetricValue(run.primary_metric_value)})`,
        "success",
        "Training Complete"
      );
      await reload();
      setSelectedRun(run);
    } catch (err) {
      notify(err?.response?.data?.detail || "Training execution failed.", "error", "Training Failed");
    } finally {
      setTraining(false);
    }
  };

  const openRegisterModal = (run) => {
    setRegisterRun(run);
    setModelName(`${experiment.problem_type}_${run.algorithm}_model`);
    setModelStage("Staging");
    setModelDesc(`Registered from ${experiment.name} run ${shortRunId(run.run_id)}`);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!registerRun || !modelName.trim()) return;
    setRegistering(true);
    try {
      await modelService.registerModel({
        run_id: registerRun.run_id,
        model_name: modelName.trim(),
        stage: modelStage,
        description: modelDesc.trim(),
      });
      notify(`Registered '${modelName.trim()}' in MLflow Model Registry`, "success", "Model Registered");
      setRegisterRun(null);
    } catch (err) {
      notify(err?.response?.data?.detail || "Registration failed.", "error", "Registry Error");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <MainLayout title="Experiment Details" breadcrumb="Experiments / Details">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/experiments"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Experiments
        </Link>
      </div>

      {loading && <Loading message="Loading experiment runs & MLflow telemetry..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && experiment && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {experiment.name}
                </h2>
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {titleCase(experiment.problem_type)}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {experiment.description || "MLflow-tracked experiment pipeline."}
              </p>
              <p className="text-xs font-mono text-slate-400">
                MLflow Experiment ID: {experiment.mlflow_experiment_id || "local"} · Total Runs:{" "}
                {experiment.run_count}
              </p>
            </div>

            {experiment.best_run && (
              <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg px-4 py-3 text-right shrink-0">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center justify-end gap-1">
                  <Award className="w-3.5 h-3.5" />
                  Best Run ({titleCase(experiment.best_run.algorithm)})
                </p>
                <p className="font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatMetricValue(experiment.best_metric_value)}{" "}
                  <span className="text-xs font-sans font-normal text-slate-500">
                    {experiment.best_metric_name}
                  </span>
                </p>
              </div>
            )}
          </div>

          <form
            onSubmit={handleTrain}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                  Execute New MLflow Training Run
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Trains a real Scikit-learn estimator, logs parameters, metrics, and Joblib/MLflow model artifacts.
                </p>
              </div>
              <button
                type="submit"
                disabled={training}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Play className="w-4 h-4" />
                {training ? "Training Model..." : "Execute Run"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              {experiment.problem_type === "classification" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Algorithm
                    </label>
                    <select
                      value={clfAlgo}
                      onChange={(e) => setClfAlgo(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      <option value="random_forest">Random Forest</option>
                      <option value="logistic_regression">Logistic Regression</option>
                      <option value="decision_tree">Decision Tree</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Test Split Ratio
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.1"
                      max="0.5"
                      value={testSize}
                      onChange={(e) => setTestSize(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                    />
                  </div>
                  {clfAlgo === "random_forest" && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        n_estimators
                      </label>
                      <input
                        type="number"
                        min="10"
                        max="500"
                        value={nEstimators}
                        onChange={(e) => setNEstimators(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                      />
                    </div>
                  )}
                  {clfAlgo !== "logistic_regression" ? (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        max_depth
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={maxDepth}
                        onChange={(e) => setMaxDepth(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Regularization C
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="100"
                        value={cParam}
                        onChange={(e) => setCParam(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                      />
                    </div>
                  )}
                </>
              )}

              {experiment.problem_type === "regression" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Algorithm
                    </label>
                    <select
                      value={regAlgo}
                      onChange={(e) => setRegAlgo(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      <option value="random_forest_regressor">Random Forest Regressor</option>
                      <option value="linear_regression">Linear Regression</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Test Split Ratio
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.1"
                      max="0.5"
                      value={testSize}
                      onChange={(e) => setTestSize(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                    />
                  </div>
                  {regAlgo === "random_forest_regressor" && (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          n_estimators
                        </label>
                        <input
                          type="number"
                          min="10"
                          max="500"
                          value={nEstimators}
                          onChange={(e) => setNEstimators(e.target.value)}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          max_depth
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="50"
                          value={maxDepth}
                          onChange={(e) => setMaxDepth(e.target.value)}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              {experiment.problem_type === "clustering" && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Number of Clusters (k)
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="12"
                    value={nClusters}
                    onChange={(e) => setNClusters(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              )}
            </div>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                Tracked Experiment Runs ({experiment.runs?.length || 0})
              </h3>
              <Link
                to="/compare"
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                Compare Runs Side-by-Side
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4">Run Name</th>
                    <th className="py-2.5 px-4">Run ID</th>
                    <th className="py-2.5 px-4">Algorithm</th>
                    <th className="py-2.5 px-4 text-right">Primary Score</th>
                    <th className="py-2.5 px-4 text-right">Duration</th>
                    <th className="py-2.5 px-4">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(experiment.runs || []).map((run) => {
                    const active = selectedRun?.run_id === run.run_id;
                    return (
                      <tr
                        key={run.run_id}
                        onClick={() => setSelectedRun(run)}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? "bg-blue-50/70 dark:bg-blue-950/30"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          {run.run_name}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                          {shortRunId(run.run_id)}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                          {titleCase(run.algorithm)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                          {formatMetricValue(run.primary_metric_value)}{" "}
                          <span className="text-[11px] text-slate-400 font-sans">
                            ({run.primary_metric_name})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
                          {formatMetricValue(run.execution_time_sec, 3)}s
                        </td>
                        <td className="py-2.5 px-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {formatDateTime(run.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <RunDetails run={selectedRun} onRegisterClick={openRegisterModal} />
        </div>
      )}

      {registerRun && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleRegisterSubmit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
              Register Model in MLflow Registry
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Source Run: {shortRunId(registerRun.run_id)} ({titleCase(registerRun.algorithm)})
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Model Name
              </label>
              <input
                type="text"
                required
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Initial Stage
              </label>
              <select
                value={modelStage}
                onChange={(e) => setModelStage(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="Staging">Staging</option>
                <option value="Production">Production</option>
                <option value="None">None</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={modelDesc}
                onChange={(e) => setModelDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRegisterRun(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={registering}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
              >
                {registering ? "Registering..." : "Register Model"}
              </button>
            </div>
          </form>
        </div>
      )}
    </MainLayout>
  );
}
