/**
 * Unified Data Service for E-commerce Application
 * Single source of truth for all data fetching and management
 */

import { API_ENDPOINTS } from '../config/api';

// Global cache for data management
let globalCache = {
  cmsData: null,
  products: null,
  categories: null,
  subcategories: null,
  orders: null,
  lastFetch: null,
  cacheDuration: 5 * 60 * 1000, // 5 minutes
};

// Generic API fetch function with comprehensive error handling
const fetchAPI = async (endpoint, options = {}) => {
  try {
    console.log(`🔄 Fetching data from: ${endpoint}`);
    
    const response = await fetch(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ Successfully fetched data from: ${endpoint}`);
    return { data, error: null };
  } catch (error) {
    console.error(`❌ API fetch error for ${endpoint}:`, error);
    return { data: null, error: error.message };
  }
};

// Individual data fetching functions
export const fetchCMSData = async () => {
  console.log('🎨 Fetching CMS data from:', API_ENDPOINTS.cms.config);
  const result = await fetchAPI(API_ENDPOINTS.cms.config);
  console.log('🎨 CMS API response:', result);
  return result;
};

export const fetchProducts = async () => {
  console.log('📦 Fetching products from:', API_ENDPOINTS.products);
  const result = await fetchAPI(API_ENDPOINTS.products);
  console.log('📦 Products API response:', result);
  return result;
};

export const fetchCategories = async () => {
  console.log('📂 Fetching categories from:', API_ENDPOINTS.categories);
  const result = await fetchAPI(API_ENDPOINTS.categories);
  console.log('📂 Categories API response:', result);
  return result;
};

export const fetchOrders = async () => {
  const result = await fetchAPI(API_ENDPOINTS.orders);
  return result;
};

// Combined data fetching - fetches all essential data
export const fetchAllEssentialData = async () => {
  console.log('🔄 Starting to fetch all essential data...');
  
  try {
    const [cmsResult, productsResult, categoriesResult] = await Promise.allSettled([
      fetchCMSData(),
      fetchProducts(),
      fetchCategories(),
    ]);

    // Parse CMS data - API returns { success: true, data: cmsData }
    let cmsData = {};
    let cmsError = null;
    if (cmsResult.status === 'fulfilled' && cmsResult.value.data) {
      // From test: API returns { success: true, data: actualCMSData }
      const apiResponse = cmsResult.value.data;
      if (apiResponse.success && apiResponse.data) {
        cmsData = apiResponse.data;
        console.log('🎨 CMS data parsed successfully:', Object.keys(cmsData));
      } else {
        cmsError = apiResponse.message || 'Invalid CMS response format';
      }
    } else {
      cmsError = cmsResult.status === 'rejected' ? cmsResult.reason?.message : 'CMS data not available';
      console.error('❌ CMS data error:', cmsError);
    }

    // Parse Products data - API returns { success: true, data: { products: [...] } }
    let products = [];
    let productsError = null;
    if (productsResult.status === 'fulfilled' && productsResult.value.data) {
      // From test: API returns { success: true, data: { products: [...] } }
      const apiResponse = productsResult.value.data;
      if (apiResponse.success && apiResponse.data && apiResponse.data.products) {
        products = apiResponse.data.products;
        console.log('📦 Products parsed successfully:', products.length);
      } else {
        productsError = apiResponse.message || 'Invalid products response format';
      }
    } else {
      productsError = productsResult.status === 'rejected' ? productsResult.reason?.message : 'Products data not available';
      console.error('❌ Products data error:', productsError);
    }

    // Parse Categories data - API returns { success: true, data: { categories: [...] } }
    let categories = [];
    let categoriesError = null;
    if (categoriesResult.status === 'fulfilled' && categoriesResult.value.data) {
      // From test: API returns { success: true, data: { categories: [...] } }
      const apiResponse = categoriesResult.value.data;
      if (apiResponse.success && apiResponse.data && apiResponse.data.categories) {
        categories = apiResponse.data.categories;
        console.log('📂 Categories parsed successfully:', categories.length);
      } else {
        categoriesError = apiResponse.message || 'Invalid categories response format';
      }
    } else {
      categoriesError = categoriesResult.status === 'rejected' ? categoriesResult.reason?.message : 'Categories data not available';
      console.error('❌ Categories data error:', categoriesError);
    }

    const result = {
      cmsData,
      products,
      categories,
      errors: {
        cms: cmsError,
        products: productsError,
        categories: categoriesError,
      },
      timestamp: new Date().toISOString(),
    };

    // Log success metrics
    console.log('✅ All essential data processed:', {
      cmsDataKeys: Object.keys(result.cmsData),
      productsCount: result.products.length,
      categoriesCount: result.categories.length,
      hasErrors: Object.values(result.errors).some(error => error !== null)
    });

    return result;
  } catch (error) {
    console.error('❌ Error in fetchAllEssentialData:', error);
    return {
      cmsData: {},
      products: [],
      categories: [],
      errors: { general: error.message },
      timestamp: new Date().toISOString(),
    };
  }
};

// Cache management functions
export const getCachedData = () => {
  const now = Date.now();
  if (globalCache.lastFetch && (now - globalCache.lastFetch) < globalCache.cacheDuration) {
    console.log('📋 Returning cached data');
    return {
      cmsData: globalCache.cmsData || {},
      products: globalCache.products || [],
      categories: globalCache.categories || [],
      fromCache: true,
      cacheAge: Math.floor((now - globalCache.lastFetch) / 1000) // Age in seconds
    };
  }
  return null;
};

export const setCachedData = (data) => {
  globalCache = {
    ...globalCache,
    cmsData: data.cmsData,
    products: data.products,
    categories: data.categories,
    lastFetch: Date.now(),
  };
  console.log('💾 Data cached successfully');
};

export const clearCache = () => {
  globalCache = {
    cmsData: null,
    products: null,
    categories: null,
    subcategories: null,
    orders: null,
    lastFetch: null,
    cacheDuration: 5 * 60 * 1000,
  };
  console.log('🗑️ Cache cleared');
};

// Data utility functions
export const filterProductsByCategory = (products, categoryId) => {
  if (!products || !categoryId) return [];
  return products.filter(product => 
    product.category === categoryId || product.categoryId === categoryId
  );
};

export const getFeaturedProducts = (products) => {
  if (!products) return [];
  return products.filter(product => product.featured || product.isFeatured);
};

export const getNewArrivals = (products, limit = 10) => {
  if (!products) return [];
  return products
    .filter(product => product.newArrival || product.isNewArrival)
    .slice(0, limit);
};

export const getProductById = (products, id) => {
  if (!products || !id) return null;
  return products.find(product => product._id === id || product.id === id);
};

export const getCategoryById = (categories, id) => {
  if (!categories || !id) return null;
  return categories.find(category => category._id === id || category.id === id);
};

export const searchProducts = (products, searchTerm) => {
  if (!products || !searchTerm) return products;
  
  const term = searchTerm.toLowerCase().trim();
  return products.filter(product => 
    product.name?.toLowerCase().includes(term) ||
    product.description?.toLowerCase().includes(term) ||
    product.tags?.some(tag => tag.toLowerCase().includes(term)) ||
    product.category?.toLowerCase().includes(term)
  );
};

export const filterProductsByPrice = (products, minPrice = 0, maxPrice = Infinity) => {
  if (!products) return [];
  return products.filter(product => {
    const price = parseFloat(product.price) || 0;
    return price >= minPrice && price <= maxPrice;
  });
};

export const sortProducts = (products, sortBy = 'name', sortOrder = 'asc') => {
  if (!products) return [];
  
  const sorted = [...products];
  
  sorted.sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    // Handle price sorting
    if (sortBy === 'price') {
      aValue = parseFloat(aValue) || 0;
      bValue = parseFloat(bValue) || 0;
    }
    
    // Handle date sorting
    if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }
    
    // Handle string sorting
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
  
  return sorted;
};

// Main data service class
export class UnifiedDataService {
  static async fetchAllData() {
    // Try to get cached data first
    const cachedData = getCachedData();
    if (cachedData) {
      return cachedData;
    }

    // Fetch fresh data
    const freshData = await fetchAllEssentialData();
    
    // Cache the fresh data
    setCachedData(freshData);
    
    return freshData;
  }

  static async refreshData() {
    clearCache();
    return await this.fetchAllData();
  }

  static async fetchCMSData() {
    return await fetchCMSData();
  }

  static async fetchProducts() {
    return await fetchProducts();
  }

  static async fetchCategories() {
    return await fetchCategories();
  }

  // Utility methods
  static filterProductsByCategory = filterProductsByCategory;
  static getFeaturedProducts = getFeaturedProducts;
  static getNewArrivals = getNewArrivals;
  static getProductById = getProductById;
  static getCategoryById = getCategoryById;
  static searchProducts = searchProducts;
  static filterProductsByPrice = filterProductsByPrice;
  static sortProducts = sortProducts;
  
  // Cache methods
  static getCachedData = getCachedData;
  static setCachedData = setCachedData;
  static clearCache = clearCache;
}

// Export individual functions for backward compatibility
export default UnifiedDataService;

// Export a hook-friendly service object
export const DataServiceAPI = {
  fetchAllData: UnifiedDataService.fetchAllData,
  refreshData: UnifiedDataService.refreshData,
  fetchCMSData: UnifiedDataService.fetchCMSData,
  fetchProducts: UnifiedDataService.fetchProducts,
  fetchCategories: UnifiedDataService.fetchCategories,
  
  // Utility functions
  filterProductsByCategory,
  getFeaturedProducts,
  getNewArrivals,
  getProductById,
  getCategoryById,
  searchProducts,
  filterProductsByPrice,
  sortProducts,
  
  // Cache functions
  getCachedData,
  setCachedData,
  clearCache,
};