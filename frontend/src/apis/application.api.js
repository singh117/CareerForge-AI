import api from "../utils/axios";

export const getApplications = async () => {
  const response = await api.get("/api/applications");
  return response.data;
};

export const createApplication = async (data) => {
  const response = await api.post("/api/applications", data);
  return response.data;
};

export const updateApplication = async (id, data) => {
  const response = await api.put(`/api/applications/${id}`, data);
  return response.data;
};

export const deleteApplication = async (id) => {
  const response = await api.delete(`/api/applications/${id}`);
  return response.data;
};
