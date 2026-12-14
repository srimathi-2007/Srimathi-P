import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ThemeProvider } from "./context/ThemeContext";
import Analytics from "./pages/Analytics";
import Artifacts from "./pages/Artifacts";
import CreateExperiment from "./pages/CreateExperiment";
import Dashboard from "./pages/Dashboard";
import Datasets from "./pages/Datasets";
import ExperimentDetails from "./pages/ExperimentDetails";
import Experiments from "./pages/Experiments";
import Login from "./pages/Login";
import ModelDetails from "./pages/ModelDetails";
import ModelRegistry from "./pages/ModelRegistry";
import Monitoring from "./pages/Monitoring";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import Reports from "./pages/Reports";
import RunComparison from "./pages/RunComparison";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/experiments" element={<Experiments />} />
              <Route path="/experiments/new" element={<CreateExperiment />} />
              <Route path="/experiments/:id" element={<ExperimentDetails />} />
              <Route path="/compare" element={<RunComparison />} />
              <Route path="/registry" element={<ModelRegistry />} />
              <Route path="/models/:name" element={<ModelDetails />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/datasets" element={<Datasets />} />
              <Route path="/artifacts" element={<Artifacts />} />
              <Route path="/monitoring" element={<Monitoring />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
