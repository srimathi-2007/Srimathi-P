import api from "./api";

export const modelService = {
  listModels: async (params = {}) => (await api.get("/models", { params })).data,
  getModel: async (name) => (await api.get(`/models/${encodeURIComponent(name)}`)).data,
  registerModel: async (payload) => (await api.post("/models/register", payload)).data,
  transitionStage: async (name, version, stage) =>
    (await api.patch(`/models/${encodeURIComponent(name)}/versions/${version}/stage`, { stage })).data,
  listArtifacts: async (params = {}) => (await api.get("/artifacts", { params })).data,
  getArtifactDownloadUrl: (id) => `/api/artifacts/${id}/download`,
  listDatasets: async () => (await api.get("/datasets")).data,
  uploadDataset: async (file, name) => {
    const formData = new FormData();
    formData.append("file", file);
    if (name) formData.append("name", name);
    return (
      await api.post("/datasets/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data;
  },
};
