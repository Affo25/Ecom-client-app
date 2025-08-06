import { API_ENDPOINTS } from '../config/api';
import GoogleProvider from "next-auth/providers/google";


// Generic API fetch function with error handling
export const fetchAPI = async (endpoint, options = {}) => {
  try {
    console.log('🌐 API Request:', {
      url: endpoint,
      method: options.method || 'GET',
      hasBody: !!options.body,
      bodyLength: options.body ? options.body.length : 0,
      hasAuth: !!options.headers?.Authorization,
      credentials: options.credentials || 'include'
    });
    
    if (options.body) {
      console.log('🌐 API Request Body:', options.body.substring(0, 500) + (options.body.length > 500 ? '...' : ''));
    }

    const response = await fetch(endpoint, {
      credentials: 'include', // Include cookies in requests
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    console.log('🌐 API Response:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      url: response.url
    });

    const data = await response.json();

    if (!response.ok) {
      // Extract error message from response data if available
      const errorMessage = data.message || data.error || `API request failed: ${response.status} ${response.statusText}`;
      console.error(`❌ API Error (${response.status}):`, errorMessage);
      console.error('❌ Response data:', data);
      return { data: null, error: errorMessage, status: response.status };
    }

    return { data, error: null, status: response.status };
  } catch (error) {
    console.error('❌ API fetch error:', error);
    return { data: null, error: error.message, status: 500 };
  }
};

// Authentication API functions
export const loginUser = async (credentials) => {
  return await fetchAPI(API_ENDPOINTS.auth.login, {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

export const registerUser = async (userData) => {
  return await fetchAPI(API_ENDPOINTS.auth.register, {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const logoutUser = async () => {
  return await fetchAPI(API_ENDPOINTS.auth.logout, {
    method: 'POST',
  });
};

export const getUserProfile = async () => {
  return await fetchAPI(API_ENDPOINTS.auth.profile, {
    method: 'GET',
  });
};

// Specific API functions
export const fetchCMSData = async () => {
  return await fetchAPI(API_ENDPOINTS.cms.config);
};

export const fetchProducts = async () => {
  return await fetchAPI(API_ENDPOINTS.products);
};

export const fetchCategories = async () => {
  return await fetchAPI(API_ENDPOINTS.categories);
};

export const fetchGoogleLogin = async () => {
  // TODO: Implement Google login functionality
  console.log('Google login not implemented yet');
  return { data: null, error: 'Google login not implemented', status: 501 };
};

// Order API functions with authentication
export const createOrder = async (orderData) => {
  console.log('🛒 CreateOrder: Starting order creation process...');
  
  // Import AuthService to get auth headers
  const AuthService = (await import('./authService')).default;
  
  // Check if user is authenticated (frontend check)
  const isAuth = AuthService.isAuthenticated();
  console.log('🛒 CreateOrder: Frontend auth check:', isAuth);
  
  // Get current token directly
  const token = localStorage.getItem('authToken');
  console.log('🛒 CreateOrder: Token from localStorage:', token ? 'EXISTS' : 'NOT FOUND');
  
  // Get current user profile to include user ID (optional, don't fail if it doesn't work)
  let userProfile = null;
  try {
    console.log('🛒 CreateOrder: Fetching user profile...');
    userProfile = await AuthService.getProfile();
    console.log('🛒 CreateOrder: Profile result:', userProfile);
  } catch (error) {
    console.log('🛒 CreateOrder: Profile fetch failed, continuing without it:', error);
  }

  // Add user ID to order data if profile was successful
  const orderDataWithUser = {
    ...orderData,
    userId: userProfile?.success ? (userProfile.data.user?.id || userProfile.data.id) : null,
    userEmail: userProfile?.success ? (userProfile.data.user?.email || userProfile.data.email) : null
  };
  
  console.log('🛒 CreateOrder: Original order data:', orderData);
  console.log('🛒 CreateOrder: Final order data:', JSON.stringify(orderDataWithUser, null, 2));
  console.log('🛒 CreateOrder: Data structure check:', {
    hasCustomer: !!orderDataWithUser.customer,
    hasShippingAddress: !!orderDataWithUser.shippingAddress,
    hasItems: !!orderDataWithUser.items,
    itemsCount: orderDataWithUser.items?.length || 0,
    hasTotalAmount: !!orderDataWithUser.totalAmount,
    totalAmount: orderDataWithUser.totalAmount
  });

  // Create headers - primarily rely on cookies, but include token as backup
  const headers = {
    'Content-Type': 'application/json'
  };
  
  // Add token to Authorization header as backup (since cookies are primary)
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  console.log('🛒 CreateOrder: Request headers:', headers);
  console.log('🛒 CreateOrder: Making API call to:', API_ENDPOINTS.orders);
  console.log('🛒 CreateOrder: Credentials will be included for cookie auth');

  try {
    const result = await fetchAPI(API_ENDPOINTS.orders, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(orderDataWithUser),
    });

    console.log('🛒 CreateOrder: API response:', result);
    
    // Check if authentication failed
    if (result.error && (result.error.includes('login') || result.error.includes('token') || result.error.includes('auth'))) {
      return {
        ...result,
        requiresAuth: true
      };
    }
    
    return result;
  } catch (error) {
    console.error('🛒 CreateOrder: Fetch error:', error);
    return {
      data: null,
      error: error.message || 'Network error occurred',
      status: 500
    };
  }
};

// Combined data fetching
export const fetchAllData = async () => {
  const [cmsResult, productsResult, categoriesResult] = await Promise.allSettled([
    fetchCMSData(),
    fetchProducts(),
    fetchCategories(),
  ]);

  return {
    cmsData: cmsResult.status === 'fulfilled' ? cmsResult.value.data?.cms || {} : {},
    products: productsResult.status === 'fulfilled' ? productsResult.value.data?.products || [] : [],
    categories: categoriesResult.status === 'fulfilled' ? categoriesResult.value.data?.categories || [] : [],
    errors: {
      cms: cmsResult.status === 'rejected' ? cmsResult.reason : null,
      products: productsResult.status === 'rejected' ? productsResult.reason : null,
      categories: categoriesResult.status === 'rejected' ? categoriesResult.reason : null,
    },
  };
}; 