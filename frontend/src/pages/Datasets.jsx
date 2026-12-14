import { useEffect, useState } from "react";
import { Database, Upload } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import Loading from "../components/common/Loading";
import ErrorMessage from "../components/common/ErrorMessage";
import { useFetch } from "../hooks/useFetch";
import { useNotification } from "../context/NotificationContext";
import { modelService } from "../services/modelService";
import { formatBytes, formatDateTime } from "../utils/formatters";

export default function Datasets() {
  const { data, loading, error, reload } = useFetch(() => modelService.listDatasets(), []);
  const datasets = data?.items || [];
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [datasetName, setDatasetName] = useState("");
  const [uploading, setUploading] = useState(false);
  const { notify } = useNotification();

  useEffect(() => {
    if (datasets.length && !selected) {
      setSelected(datasets[0]);
    }
  }, [datasets, selected]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      notify("Choose a CSV file to upload.", "warning", "Missing File");
      return;
    }
    setUploading(true);
    try {
      const created = await modelService.uploadDataset(file, datasetName.trim());
      notify(`Uploaded '${created.name}' (${created.row_count} rows)`, "success", "Dataset Uploaded");
      setFile(null);
      setDatasetName("");
      await reload();
      setSelected(created);
    } catch (err) {
      notify(err?.response?.data?.detail || "CSV upload failed.", "error", "Upload Error");
    } finally {
      setUploading(false);
    }
  };

  const previewRows = selected?.preview || [];
  const columns = selected?.columns || [];
  const missingEntries = Object.entries(selected?.missing_summary || {});

  return (
    <MainLayout title="Datasets" breadcrumb="Platform / Datasets">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Dataset Management
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Upload CSV datasets, inspect schema dimensions, audit missing values, and preview rows.
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-end gap-4"
      >
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Dataset Label (Optional)
          </label>
          <input
            type="text"
            value={datasetName}
            onChange={(e) => setDatasetName(e.target.value)}
            placeholder="e.g. Churn Validation Split v1"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="flex-1 min-w-[240px]">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            CSV Dataset File (Max 15 MB)
          </label>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-200 hover:file:bg-slate-200"
          />
        </div>
        <button
          type="submit"
          disabled={uploading || !file}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <Upload className="w-4 h-4" />
          {uploading ? "Uploading..." : "Upload CSV"}
        </button>
      </form>

      {loading && <Loading message="Loading dataset catalog..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                Dataset History ({datasets.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {datasets.map((ds) => {
                const active = selected?.id === ds.id;
                return (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => setSelected(ds)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      active
                        ? "bg-blue-50/70 dark:bg-blue-950/30"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {ds.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                      <span>
                        {ds.row_count} × {ds.column_count}
                      </span>
                      <span>{formatBytes(ds.file_size_bytes)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-5">
            {selected ? (
              <>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                        {selected.name}
                      </h3>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                        {selected.filename} · Uploaded {formatDateTime(selected.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400 block">File Size</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-1 block">
                        {formatBytes(selected.file_size_bytes)}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400 block">Rows</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-1 block">
                        {selected.row_count}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400 block">Columns</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-1 block">
                        {selected.column_count}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400 block">Missing Cells</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-1 block">
                        {selected.missing_values_count}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Missing Value Analysis by Column
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      {missingEntries.map(([col, missing]) => (
                        <div
                          key={col}
                          className="flex items-center justify-between px-3 py-1.5 rounded-md border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
                        >
                          <span className="font-mono truncate text-slate-700 dark:text-slate-300 mr-2">
                            {col}
                          </span>
                          <span
                            className={`font-mono tabular-nums font-semibold ${
                              missing > 0
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            {missing}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800">
                    <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                      Dataset Preview (First {previewRows.length} Rows)
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400">
                          {columns.map((c) => (
                            <th key={c} className="py-2.5 px-3 font-mono font-medium whitespace-nowrap">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {previewRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            {columns.map((c) => (
                              <td
                                key={c}
                                className="py-2 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap"
                              >
                                {row[c] === "" || row[c] === null || row[c] === undefined
                                  ? "null"
                                  : String(row[c])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
                Select a dataset to view its schema and row preview.
              </div>
            )}
          </div>
        </div>
      )}
    </MainLayout>
  );
}
