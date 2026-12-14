import api from "./api";

export const analyticsService = {
  getMetrics: async () => (await api.get("/analytics/metrics")).data,
  getPerformance: async () => (await api.get("/analytics/performance")).data,
  getReportsSummary: async () => (await api.get("/reports/experiments")).data,
  getExportUrl: (format = "csv") => `/api/reports/export?format=${format}`,
  getMonitoringStatus: async () => (await api.get("/monitoring/status")).data,
  getMonitoringLogs: async (params = {}) => (await api.get("/monitoring/logs", { params })).data,
};
