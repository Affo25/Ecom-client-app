import { API_ENDPOINTS } from '../config/api';

// Generic API fetch function with error handling for auth
const authFetch = async (endpoint, options = {}) => {
  try {
    const response = await fetch(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Include cookies for authentication
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `API request failed: ${response.status} ${response.statusText}`);
    }

    return { 
      data, 
      error: null,
      status: response.status,
      success: true
    };
  } catch (error) {
    console.error('Auth API error:', error);
    return { 
      data: null, 
      error: error.message || 'An error occurred',
      status: error.status || 500,
      success: false
    };
  }
};

// Authentication Service Class
class AuthService {
  // Login with email and password
  static async login(credentials) {
    const { email, password } = credentials;
    
    // Validate input
    if (!email || !password) {
      return {
        data: null,
        error: 'Email and password are required',
        success: false
      };
    }

    console.log('🔐 AuthService: Attempting login for:', email);
    const result = await authFetch(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    console.log('🔐 AuthService: Login API response:', result);
    console.log('🔐 AuthService: Response data structure:', JSON.stringify(result.data, null, 2));
    
    return result;
  }

  // Register new user
  static async register(userData) {
    const { username, email, password, confirmPassword , role="customer"} = userData;
    
    // Validate input
    if (!username || !email || !password || role) {
      return {
        data: null,
        error: 'Username, email, and password are required',
        success: false
      };
    }

    if (password !== confirmPassword) {
      return {
        data: null,
        error: 'Passwords do not match',
        success: false
      };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        data: null,
        error: 'Please enter a valid email address',
        success: false
      };
    }

    // Validate password strength
    if (password.length < 6) {
      return {
        data: null,
        error: 'Password must be at least 6 characters long',
        success: false
      };
    }

    return await authFetch(API_ENDPOINTS.auth.register, {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
  }

  // Google OAuth login
  static async googleLogin() {
    try {
      // Redirect to Google OAuth endpoint
      window.location.href = API_ENDPOINTS.auth.googleLogin;
      return { success: true };
    } catch (error) {
      return {
        data: null,
        error: 'Failed to initiate Google login',
        success: false
      };
    }
  }

  // Logout user
  static async logout() {
    return await authFetch(API_ENDPOINTS.auth.logout, {
      method: 'POST',
    });
  }

  // Get current user profile
  static async getProfile() {
    // Get auth headers (includes token if available)
    const authHeaders = AuthService.getAuthHeaders();
    
    console.log('🔄 AuthService.getProfile: Making request with headers:', {
      hasAuthHeader: !!authHeaders.Authorization,
      endpoint: API_ENDPOINTS.auth.profile
    });
    
    return await authFetch(API_ENDPOINTS.auth.profile, {
      method: 'GET',
      headers: {
        ...authHeaders,
      },
    });
  }

  // Refresh authentication token
  static async refreshToken() {
    return await authFetch(API_ENDPOINTS.auth.refresh, {
      method: 'POST',
    });
  }

  // Check if user is authenticated (client-side check)
  static isAuthenticated() {
    // Check for token in localStorage
    const token = localStorage.getItem('authToken');
    console.log('🔍 Checking authentication:', token ? 'Token found in localStorage' : 'No token in localStorage');
    
    // Check for specific auth cookie
    const hasAuthCookie = document.cookie.split(';').some(cookie => 
      cookie.trim().startsWith('token=')
    );
    console.log('🔍 Cookie check:', hasAuthCookie ? 'Auth cookie found' : 'No auth cookie');
    console.log('🔍 All cookies:', document.cookie);
    
    const isAuth = !!token || hasAuthCookie;
    console.log('🔍 Final auth status:', isAuth);
    
    return isAuth;
  }

  // Save authentication token
  static saveToken(token) {
    console.log('🔐 Saving token:', token ? 'Token received' : 'No token provided');
    if (token) {
      localStorage.setItem('authToken', token);
      console.log('✅ Token saved to localStorage');
    } else {
      console.warn('⚠️ No token to save');
    }
  }

  // Remove authentication token
  static removeToken() {
    localStorage.removeItem('authToken');
  }

  // Add token to request headers
  static getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

export default AuthService;

// Export individual methods for convenience
export const {
  login,
  register,
  googleLogin,
  logout,
  getProfile,
  refreshToken,
  isAuthenticated,
  saveToken,
  removeToken,
  getAuthHeaders
} = AuthService;