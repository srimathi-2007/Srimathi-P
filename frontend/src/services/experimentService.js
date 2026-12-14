import api from "./api";

export const experimentService = {
  getDashboardStats: async () => (await api.get("/dashboard/stats")).data,
  getRecentActivity: async (limit = 15) => (await api.get("/dashboard/recent-activity", { params: { limit } })).data,
  listExperiments: async (params = {}) => (await api.get("/experiments", { params })).data,
  createExperiment: async (payload) => (await api.post("/experiments", payload)).data,
  getExperiment: async (id) => (await api.get(`/experiments/${id}`)).data,
  deleteExperiment: async (id) => (await api.delete(`/experiments/${id}`)).data,
  listRuns: async (params = {}) => (await api.get("/runs", { params })).data,
  getRun: async (runId) => (await api.get(`/runs/${runId}`)).data,
  compareRuns: async (runIds) => (await api.post("/runs/compare", { run_ids: runIds })).data,
  trainClassification: async (payload) => (await api.post("/ml/train/classification", payload)).data,
  trainRegression: async (payload) => (await api.post("/ml/train/regression", payload)).data,
  trainClustering: async (payload) => (await api.post("/ml/train/clustering", payload)).data,
};
