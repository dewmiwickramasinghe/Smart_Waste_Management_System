import axios from '../../utils/axios';

/**
 * ApiService - Base API service class
 * Demonstrates: Abstraction, Encapsulation, Singleton Pattern
 */
class ApiService {
  #baseURL; // Private field
  #axios; // Private field

  constructor() {
    this.#baseURL = '/api';
    this.#axios = axios;
  }

  /**
   * Protected method - Make GET request
   * Demonstrates: Encapsulation
   */
  async _get(endpoint, config = {}) {
    try {
      const response = await this.#axios.get(`${endpoint}`, config);
      return this._handleSuccess(response);
    } catch (error) {
      return this._handleError(error);
    }
  }

  /**
   * Protected method - Make POST request
   */
  async _post(endpoint, data, config = {}) {
    try {
      const response = await this.#axios.post(`${endpoint}`, data, config);
      return this._handleSuccess(response);
    } catch (error) {
      return this._handleError(error);
    }
  }

  /**
   * Protected method - Make PUT request
   */
  async _put(endpoint, data, config = {}) {
    try {
      const response = await this.#axios.put(`${endpoint}`, data, config);
      return this._handleSuccess(response);
    } catch (error) {
      return this._handleError(error);
    }
  }

  /**
   * Protected method - Make DELETE request
   */
  async _delete(endpoint, config = {}) {
    try {
      const response = await this.#axios.delete(`${endpoint}`, config);
      return this._handleSuccess(response);
    } catch (error) {
      return this._handleError(error);
    }
  }

  /**
   * Protected method - Handle successful response
   * Demonstrates: Template Method Pattern
   */
  _handleSuccess(response) {
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message,
      status: response.status
    };
  }

  /**
   * Protected method - Handle error response
   * Demonstrates: Error handling encapsulation
   */
  _handleError(error) {
    console.error(`[API Error]`, error);

    if (error.response) {
      // Server responded with error
      return {
        success: false,
        message: error.response.data?.message || 'Server error occurred',
        status: error.response.status,
        data: null
      };
    } else if (error.request) {
      // Request made but no response
      return {
        success: false,
        message: 'No response from server',
        status: 0,
        data: null
      };
    } else {
      // Request setup error
      return {
        success: false,
        message: error.message || 'Request failed',
        status: 0,
        data: null
      };
    }
  }

  /**
   * Set authentication token
   */
  setAuthToken(token) {
    if (token) {
      this.#axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      console.log('✅ Auth token set');
    } else {
      delete this.#axios.defaults.headers.common['Authorization'];
      console.log('✅ Auth token removed');
    }
  }

  /**
   * Get base URL
   */
  get baseURL() {
    return this.#baseURL;
  }
}

// Singleton pattern
export default new ApiService();

