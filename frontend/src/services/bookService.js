import axios from 'axios';

const API_BASE_URL = '/api/books';

const authHeaders = (token) => {
  if (!token) {
    return {};
  }
  return {
    Authorization: `Bearer ${token}`
  };
};

const bookService = {
  // Fetch all books
  getAllBooks: async () => {
    try {
      const response = await axios.get(API_BASE_URL);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Fetch book by ID
  getBookById: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create book
  createBook: async (book, token) => {
    try {
      const response = await axios.post(API_BASE_URL, book, {
        headers: authHeaders(token)
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update book
  updateBook: async (id, book, token) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/${id}`, book, {
        headers: authHeaders(token)
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete book
  deleteBook: async (id, token) => {
    try {
      await axios.delete(`${API_BASE_URL}/${id}`, {
        headers: authHeaders(token)
      });
    } catch (error) {
      throw error;
    }
  },

  // Borrowing statistics
  getTopBorrowed: async (token) => {
    const response = await axios.get('/api/books/statistics/top-borrowed', {
      headers: token ? authHeaders(token) : undefined
    });
    return response.data;
  }
};

export default bookService;

