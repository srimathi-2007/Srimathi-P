import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-center">
      <div className="max-w-md space-y-4">
        <p className="font-mono text-4xl font-bold text-blue-600 dark:text-blue-400">404</p>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Workspace Route Not Found
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The experiment, model, or dashboard path you requested does not exist.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Overview
        </Link>
      </div>
    </div>
  );
}
