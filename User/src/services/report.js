
import apiRequest from "./api";

export const getComplaintMetadata = async () => {
  return await apiRequest("/complaints/metadata");
};

export const createComplaint = async (complaintData) => {
  return await apiRequest("/complaints", {
    method: "POST",
    body: JSON.stringify(complaintData),
  });
};

export const getMyComplaints = async (params = {}) => {
  const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      acc[key] = String(value);
    }
    return acc;
  }, {});

  const queryString = new URLSearchParams(cleanParams).toString();
  return await apiRequest(
    queryString ? `/complaints?${queryString}` : "/complaints"
  );
};

export const getComplaintDetails = async (complaintId) => {
  return await apiRequest(`/complaints/${complaintId}`);
};
