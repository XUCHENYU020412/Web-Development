import axios from 'axios';

const API_BASE_URL = '/api/users';

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`
});

const userService = {
  getUsers: async (roleFilter, token) => {
    const config = {
      headers: authHeaders(token)
    };
    if (roleFilter && roleFilter !== 'ALL') {
      config.params = { role: roleFilter };
    }
    const response = await axios.get(API_BASE_URL, config);
    return response.data;
  },
  getRoles: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/roles`, {
      headers: authHeaders(token)
    });
    return response.data;
  },
  createUser: async (payload, token) => {
    const response = await axios.post(API_BASE_URL, payload, {
      headers: authHeaders(token)
    });
    return response.data;
  },
  updateUser: async (id, payload, token) => {
    const response = await axios.put(`${API_BASE_URL}/${id}`, payload, {
      headers: authHeaders(token)
    });
    return response.data;
  },
  deleteUser: async (id, token) => {
    await axios.delete(`${API_BASE_URL}/${id}`, {
      headers: authHeaders(token)
    });
  }
};

export default userService;
