import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LayoutGrid, List, Plus } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import SearchBar from "../components/common/SearchBar";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import Pagination from "../components/common/Pagination";
import ExperimentCard from "../components/experiments/ExperimentCard";
import ExperimentTable from "../components/experiments/ExperimentTable";
import { useFetch } from "../hooks/useFetch";
import { useNotification } from "../context/NotificationContext";
import { experimentService } from "../services/experimentService";

const PAGE_SIZE = 6;

export default function Experiments() {
  const [search, setSearch] = useState("");
  const [problemType, setProblemType] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [page, setPage] = useState(1);
  const { notify } = useNotification();

  const { data, loading, error, reload } = useFetch(
    () =>
      experimentService.listExperiments({
        search: search || undefined,
        problem_type: problemType !== "all" ? problemType : undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
      }),
    [search, problemType, statusFilter]
  );

  const items = useMemo(() => data?.items || [], [data]);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = items.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleDelete = async (exp) => {
    try {
      await experimentService.deleteExperiment(exp.id);
      notify(`Deleted experiment '${exp.name}'`, "info", "Experiment Removed");
      reload();
    } catch (err) {
      notify(err?.response?.data?.detail || "Failed to delete experiment.", "error", "Delete Failed");
    }
  };

  return (
    <MainLayout title="Experiments" breadcrumb="Platform / Experiments">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Experiment Tracking
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage classification, regression, and clustering workspaces synced to MLflow.
          </p>
        </div>

        <Link
          to="/experiments/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Experiment
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search experiments by name or hypothesis..."
        />

        <select
          aria-label="Filter by task type"
          value={problemType}
          onChange={(e) => {
            setProblemType(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
        >
          <option value="all">All Task Types</option>
          <option value="classification">Classification</option>
          <option value="regression">Regression</option>
          <option value="clustering">Clustering</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
        </select>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`p-1.5 rounded-md ${
              viewMode === "grid"
                ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                : "text-slate-500"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            aria-label="Table view"
            className={`p-1.5 rounded-md ${
              viewMode === "table"
                ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                : "text-slate-500"
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading && <Loading message="Fetching experiments..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && (
        <>
          {pagedItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No experiments match your search criteria.
              </p>
              <Link
                to="/experiments/new"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Create First Experiment
              </Link>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {pagedItems.map((exp) => (
                <ExperimentCard key={exp.id} experiment={exp} onDelete={handleDelete} />
              ))}
            </div>
          ) : (
            <ExperimentTable experiments={pagedItems} onDelete={handleDelete} />
          )}

          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </MainLayout>
  );
}
