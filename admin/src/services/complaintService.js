
import api from './api';

// ==========================================
// COMPLAINT API SERVICES
// Backend Base: /api/v1
// ==========================================

// 1. Get complaint metadata
// GET /complaints/metadata
export const getComplaintMetadata = async () => {
  try {
    const response = await api.get('/complaints/metadata');
    return response.data;
  } catch (error) {
    console.error('Get complaint metadata error:', error);
    throw error;
  }
};

// 2. Create a new complaint
// POST /complaints
export const createComplaint = async (complaintData) => {
  try {
    const response = await api.post('/complaints', complaintData);
    return response.data;
  } catch (error) {
    console.error('Create complaint error:', error);
    throw error;
  }
};

// 3. Get customer complaints with filters
// GET /complaints?page=1&limit=10
export const getMyComplaints = async (params = {}) => {
  try {
    const response = await api.get('/complaints', { params });
    return response.data;
  } catch (error) {
    console.error('Get complaints error:', error);
    throw error;
  }
};

// 4. Get complaint details by ID
// GET /complaints/:id
export const getComplaintDetails = async (complaintId) => {
  try {
    const response = await api.get(`/complaints/${complaintId}`);
    return response.data;
  } catch (error) {
    console.error('Get complaint details error:', error);
    throw error;
  }
};

// ==========================================
// ADMIN / SUPPORT API SERVICES
// ==========================================

// 5. Get all complaints (Admin/Support)
// GET /admin/complaints
export const getAllComplaints = async (params = {}) => {
  try {
    const response = await api.get('/admin/complaints', { params });
    return response.data;
  } catch (error) {
    console.error('Get all complaints error:', error);
    throw error;
  }
};

// 6. Update complaint status
// PATCH /admin/complaints/:id/status
export const updateComplaintStatus = async (complaintId, status) => {
  try {
    const response = await api.patch(
      `/admin/complaints/${complaintId}/status`,
      { status }
    );
    return response.data;
  } catch (error) {
    console.error('Update complaint status error:', error);
    throw error;
  }
};

// 7. Resolve complaint
// POST /admin/complaints/:id/resolve
export const resolveComplaint = async (complaintId, resolutionData) => {
  try {
    const response = await api.post(
      `/admin/complaints/${complaintId}/resolve`,
      resolutionData
    );
    return response.data;
  } catch (error) {
    console.error('Resolve complaint error:', error);
    throw error;
  }
};

// 8. Close complaint
// POST /admin/complaints/:id/close
export const closeComplaint = async (complaintId) => {
  try {
    const response = await api.post(
      `/admin/complaints/${complaintId}/close`
    );
    return response.data;
  } catch (error) {
    console.error('Close complaint error:', error);
    throw error;
  }
};
