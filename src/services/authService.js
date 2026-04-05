import api from './api';

export const authService = {
  /**
   * Register a new user account
   * @param {string} username - Username for the account
   * @param {string} password - Password for the account
   * @returns {Promise} - Response with token and user info
   */
  register: async (username, password) => {
    try {
      const response = await api.register({
        username,
        password,
      });
      
      if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('currentUser', JSON.stringify(response.user));
      }
      
      return response;
    } catch (error) {
      throw error.message || 'Registration failed';
    }
  },

  /**
   * Login with username and password
   * @param {string} username - Username
   * @param {string} password - Password
   * @returns {Promise} - Response with token and user info
   */
  login: async (username, password) => {
    try {
      const response = await api.login({
        username,
        password,
      });
      
      if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('currentUser', JSON.stringify(response.user));
      }
      
      return response;
    } catch (error) {
      throw error.message || 'Login failed';
    }
  },

  /**
   * Logout user by clearing stored auth data
   */
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
  },

  /**
   * Get current user from localStorage
   * @returns {object|null} - Current user object or null
   */
  getCurrentUser: () => {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} - True if token exists
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },

  /**
   * Get stored token
   * @returns {string|null} - JWT token or null
   */
  getToken: () => {
    return localStorage.getItem('authToken');
  },
};

export default authService;
