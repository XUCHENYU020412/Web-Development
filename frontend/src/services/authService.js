import axios from 'axios';

const authService = {
  login: async (payload) => {
    try {
      const response = await axios.post('/api/auth/login', payload);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  register: async (payload) => {
    try {
      const response = await axios.post('/api/auth/register', payload);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default authService;

