import ApiService from './ApiService';

/**
 * AuthServiceClient - Authentication service for frontend
 * Demonstrates: Inheritance, Service Pattern
 */
class AuthServiceClient {
  constructor() {
    this.apiService = ApiService;
  }

  /**
   * Register new user
   * Demonstrates: Business logic encapsulation
   */
  async register(userData) {
    console.log('📝 Registering user:', userData.email);
    return await this.apiService._post('/auth/register', userData);
  }

  /**
   * Verify email with code
   */
  async verifyEmail(email, code) {
    console.log('✉️ Verifying email:', email);
    return await this.apiService._post('/auth/verify-email', { email, code });
  }

  /**
   * Login user
   */
  async login(email, password) {
    console.log('🔐 Logging in:', email);
    const result = await this.apiService._post('/auth/login', { email, password });
    
    if (result.success && result.data.token) {
      this.#setSession(result.data.token, result.data.user);
    }
    
    return result;
  }

  /**
   * Logout user
   */
  logout() {
    console.log('👋 Logging out');
    this.#clearSession();
  }

  /**
   * Resend verification code
   */
  async resendVerification(email) {
    console.log('🔄 Resending verification code to:', email);
    return await this.apiService._post('/auth/resend-verification', { email });
  }

  /**
   * Get current user profile
   */
  async getProfile() {
    console.log('👤 Fetching user profile');
    return await this.apiService._get('/auth/me');
  }

  /**
   * Bind IoT device
   */
  async bindDevice(qrCode) {
    console.log('📱 Binding device:', qrCode);
    return await this.apiService._post('/auth/bind-device', { qrCode });
  }

  /**
   * Unbind IoT device
   */
  async unbindDevice() {
    console.log('📱 Unbinding device');
    return await this.apiService._post('/auth/unbind-device');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  /**
   * Get current user from local storage
   */
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Get auth token
   */
  getToken() {
    return localStorage.getItem('token');
  }

  /**
   * Private method - Set session data
   * Demonstrates: Encapsulation
   */
  #setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.apiService.setAuthToken(token);
    console.log('✅ Session set');
  }

  /**
   * Private method - Clear session data
   */
  #clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.apiService.setAuthToken(null);
    console.log('✅ Session cleared');
  }

  /**
   * Initialize service (call on app startup)
   */
  initialize() {
    const token = this.getToken();
    if (token) {
      this.apiService.setAuthToken(token);
      console.log('✅ AuthService initialized with token');
    }
  }
}

// Singleton pattern
export default new AuthServiceClient();

