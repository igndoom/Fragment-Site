import apiClient from './apiClient';

export const saveService = {
  /**
   * Upload a game save file
   * @param {FormData|object} saveData - Save data to upload
   * @returns {Promise} - Response with confirmation
   */
  uploadSave: async (saveData) => {
    try {
      const response = await apiClient.post('/api/save/upload', saveData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Save upload failed';
    }
  },

  /**
   * Download a specific game save
   * @param {string} saveId - ID of the save to download
   * @returns {Promise} - Save data
   */
  downloadSave: async (saveId) => {
    try {
      const response = await apiClient.get(`/api/save/download/${saveId}`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Save download failed';
    }
  },

  /**
   * Get list of all saves for current user
   * @returns {Promise} - Array of save objects
   */
  getSaves: async () => {
    try {
      const response = await apiClient.get('/api/save/list');
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to fetch saves';
    }
  },

  /**
   * Delete a save file
   * @param {string} saveId - ID of the save to delete
   * @returns {Promise} - Deletion confirmation
   */
  deleteSave: async (saveId) => {
    try {
      const response = await apiClient.delete(`/api/save/${saveId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Save deletion failed';
    }
  },

  /**
   * Format file size for display
   * @param {number} bytes - File size in bytes
   * @returns {string} - Formatted size string
   */
  formatFileSize: (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  },

  /**
   * Format date for display
   * @param {string} dateString - ISO date string
   * @returns {string} - Formatted date
   */
  formatDate: (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },
};

export default saveService;
