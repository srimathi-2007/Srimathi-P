import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, FlaskConical } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("MLOps Engineer");
  const [organization, setOrganization] = useState("StrataML Labs");
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/auth/status")
      .then((res) => {
        if (!res.data?.has_users) {
          setMode("register");
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
          role: role.trim(),
          organization: organization.trim(),
        });
        notify("Workspace account created and signed in.", "success", "Welcome to StrataML");
      } else {
        await login(email.trim(), password);
        notify("Signed in to StrataML.", "success", "Authenticated");
      }
      navigate("/");
    } catch (err) {
      notify(err?.response?.data?.detail || "Authentication failed.", "error", "Auth Error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="hidden lg:flex flex-col justify-between p-10 bg-slate-900 text-white relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <FlaskConical className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight">StrataML</span>
        </div>

        <div className="relative z-10 my-auto space-y-6">
          <div className="rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
            <img
              src="/src/assets/images/login_ml_workspace_1797229896201.jpg"
              alt="StrataML Machine Learning Compute Lab"
              referrerPolicy="no-referrer"
              className="w-full h-72 object-cover"
            />
          </div>
          <div className="space-y-2 max-w-md">
            <h1 className="font-display text-2xl font-bold leading-snug">
              Reproducible MLflow Experiments & Model Governance
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Train Scikit-learn classification, regression, and clustering pipelines, compare runs side-by-side, and promote verified models to Production.
            </p>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          MLflow Tracking Server · FastAPI · SQLAlchemy · Scikit-learn
        </p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold">
              {mode === "register" ? "Create Engineer Account" : "Sign In to StrataML"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === "register"
                ? "Register your engineering profile for experiment & model registry attribution."
                : "Enter your credentials to access your authenticated session."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2 rounded-md transition-colors ${
                mode === "login"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`py-2 rounded-md transition-colors ${
                mode === "register"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Role
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Organization
                    </label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="engineer@strataml.dev"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-colors"
            >
              <span>{submitting ? "Submitting..." : mode === "register" ? "Create Account" : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <Link
              to="/"
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
            >
              Continue directly to MLOps Dashboard →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
