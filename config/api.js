// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5009';

export const API_ENDPOINTS = {
  products: `${API_BASE_URL}/api/products`,
  categories: `${API_BASE_URL}/api/categories`,
  orders: `${API_BASE_URL}/api/orders`,
  health: `${API_BASE_URL}/api/health`,
  
  // Authentication Endpoints
  auth: {
    login: `${API_BASE_URL}/api/auth/login`,
    register: `${API_BASE_URL}/api/auth/register`,
    logout: `${API_BASE_URL}/api/auth/logout`,
    refresh: `${API_BASE_URL}/api/auth/refresh`,
    profile: `${API_BASE_URL}/api/auth/profile`,
    googleLogin: `${API_BASE_URL}/api/auth/google`,
    googleCallback: `${API_BASE_URL}/api/auth/google/callback`,
  },
  
  // CMS Endpoints for public website
  cms: {
    config: `${API_BASE_URL}/api/cms/theme2`,        // Get CMS configuration for theme2
    data: `${API_BASE_URL}/api/cms`,                 // Get CMS data (default theme)
    schema: `${API_BASE_URL}/api/cms/schema`,        // Get CMS schema
  },

  // Admin CMS Endpoints (require authentication)
  admin: {
    cms: {
      config: `${API_BASE_URL}/api/cms/admin/config`,           // Get/Update CMS config
      uploadBanner: `${API_BASE_URL}/api/cms/admin/upload/banner`,   // Upload single banner
      uploadBanners: `${API_BASE_URL}/api/cms/admin/upload/banners`, // Upload multiple banners
      uploadLogo: `${API_BASE_URL}/api/cms/admin/upload/logo`,       // Upload logo
      files: `${API_BASE_URL}/api/cms/admin/files`,                  // List uploaded files
      deleteFile: `${API_BASE_URL}/api/cms/admin/files`,             // Delete uploaded file
    }
  }
};

export { API_BASE_URL };