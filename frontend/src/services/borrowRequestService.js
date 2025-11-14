import axios from 'axios';

const API_BASE_URL = '/api/borrow-requests';

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`
});

const borrowRequestService = {
  createRequest: async (payload, token) => {
    const response = await axios.post(API_BASE_URL, payload, {
      headers: authHeaders(token)
    });
    return response.data;
  },
  getMyRequests: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/my`, {
      headers: authHeaders(token)
    });
    return response.data;
  },
  getBorrowRecords: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/my/records`, {
      headers: authHeaders(token)
    });
    return response.data;
  },
  getAllRequests: async (token, status) => {
    const config = {
      headers: authHeaders(token)
    };
    if (status && status !== 'ALL') {
      config.params = { status };
    }
    const response = await axios.get(API_BASE_URL, config);
    return response.data;
  },
  approveRequest: async (id, token, payload) => {
    const response = await axios.post(`${API_BASE_URL}/${id}/approve`, payload || {}, {
      headers: authHeaders(token)
    });
    return response.data;
  },
  rejectRequest: async (id, token, payload) => {
    const response = await axios.post(`${API_BASE_URL}/${id}/reject`, payload || {}, {
      headers: authHeaders(token)
    });
    return response.data;
  }
};

export default borrowRequestService;
