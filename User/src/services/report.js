
import api from "./api";

export const getComplaintMetadata = async () => {
  const response = await api.get("/complaints/metadata");
  return response.data;
};

export const createComplaint = async (complaintData) => {
  const response = await api.post("/complaints", complaintData);
  return response.data;
};

export const getMyComplaints = async (params = {}) => {
  const response = await api.get("/complaints", { params });
  return response.data;
};

export const getComplaintDetails = async (complaintId) => {
  const response = await api.get(`/complaints/${complaintId}`);
  return response.data;
};
