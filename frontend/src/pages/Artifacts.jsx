import { useMemo, useState } from "react";
import { Download, FolderArchive } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import SearchBar from "../components/common/SearchBar";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import { useFetch } from "../hooks/useFetch";
import { modelService } from "../services/modelService";
import { formatBytes, formatDateTime, shortRunId, titleCase } from "../utils/formatters";

export default function Artifacts() {
  const [search, setSearch] = useState("");
  const { data, loading, error, reload } = useFetch(() => modelService.listArtifacts(), []);

  const artifacts = useMemo(() => {
    const items = data?.items || [];
    if (!search.trim()) return items;
    const term = search.toLowerCase();
    return items.filter(
      (a) =>
        a.name.toLowerCase().includes(term) ||
        (a.artifact_type || "").toLowerCase().includes(term) ||
        (a.run_name || "").toLowerCase().includes(term) ||
        (a.mlflow_run_id || "").toLowerCase().includes(term)
    );
  }, [data, search]);

  return (
    <MainLayout title="Artifacts" breadcrumb="Platform / Artifacts">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Artifact Management
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Inspect serialized Joblib models, evaluation reports, metadata, and storage paths.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Filter artifacts by filename, type, or run ID..."
        />
      </div>

      {loading && <Loading message="Listing stored MLflow artifacts..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Artifact</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Run</th>
                  <th className="py-3 px-4">Storage Location</th>
                  <th className="py-3 px-4 text-right">Size</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {artifacts.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <FolderArchive className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                          {art.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {titleCase(art.artifact_type)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="text-slate-900 dark:text-slate-100 font-medium">
                        {art.run_name || "—"}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {shortRunId(art.mlflow_run_id)}
                      </div>
                    </td>
                    <td
                      className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400 max-w-xs truncate"
                      title={art.file_path}
                    >
                      {art.file_path}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                      {formatBytes(art.file_size_bytes)}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateTime(art.created_at)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <a
                        href={modelService.getArtifactDownloadUrl(art.id)}
                        download={art.name}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
