import { API_ENDPOINTS } from '../config/api';

// Generic API fetch function with error handling
const fetchAPI = async (endpoint, options = {}) => {
  try {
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
    return { data, error: null };
  } catch (error) {
    console.error('API fetch error:', error);
    return { data: null, error: error.message };
  }
};

// Individual data fetching functions
export const fetchCMSData = async () => {
  console.log('🎨 Fetching CMS data from:', API_ENDPOINTS.cms.config);
  return await fetchAPI(API_ENDPOINTS.cms.config);
};

export const fetchProducts = async () => {
  console.log('📦 Fetching products from:', API_ENDPOINTS.products);
  return await fetchAPI(API_ENDPOINTS.products);
};

export const fetchCategories = async () => {
  console.log('📂 Fetching categories from:', API_ENDPOINTS.categories);
  return await fetchAPI(API_ENDPOINTS.categories);
};

// Combined data fetching - fetches all data in parallel
export const fetchAllData = async () => {
  console.log('🔄 Starting to fetch all data from API endpoints...');
  
  try {
    const [cmsResult, productsResult, categoriesResult] = await Promise.allSettled([
      fetchCMSData(),
      fetchProducts(),
      fetchCategories(),
    ]);

    const result = {
      cmsData: cmsResult.status === 'fulfilled' ? cmsResult.value.data?.cms || {} : {},
      products: productsResult.status === 'fulfilled' ? productsResult.value.data?.products || [] : [],
      categories: categoriesResult.status === 'fulfilled' ? categoriesResult.value.data?.categories || [] : [],
      errors: {
        cms: cmsResult.status === 'rejected' ? cmsResult.reason : null,
        products: productsResult.status === 'rejected' ? productsResult.reason : null,
        categories: categoriesResult.status === 'rejected' ? categoriesResult.reason : null,
      },
    };

    console.log('✅ All data fetched successfully:', {
      cmsDataKeys: Object.keys(result.cmsData),
      productsCount: result.products.length,
      categoriesCount: result.categories.length,
      errors: Object.values(result.errors).filter(Boolean).length
    });

    return result;
  } catch (error) {
    console.error('❌ Error in fetchAllData:', error);
    return {
      cmsData: {},
      products: [],
      categories: [],
      errors: { general: error.message }
    };
  }
};

// Data filtering and utility functions
export const filterProductsByCategory = (products, categoryId) => {
  return products.filter(product => product.category === categoryId);
};

export const getFeaturedProducts = (products) => {
  // For now, return all products. You can add logic to filter featured products
  return products;
};

export const getNewArrivals = (products) => {
  return products.filter(product => product.newArrival);
};

export const getProductById = (products, id) => {
  return products.find(product => product._id === id);
};

export const getCategoryById = (categories, id) => {
  return categories.find(category => category._id === id);
};

// Search and filter functions
export const searchProducts = (products, searchTerm) => {
  if (!searchTerm) return products;
  
  const term = searchTerm.toLowerCase();
  return products.filter(product => 
    product.name.toLowerCase().includes(term) ||
    product.description?.toLowerCase().includes(term) ||
    product.category?.toLowerCase().includes(term)
  );
};

export const filterProductsByPrice = (products, minPrice, maxPrice) => {
  return products.filter(product => {
    const price = parseFloat(product.price);
    return price >= minPrice && price <= maxPrice;
  });
};

export const sortProducts = (products, sortBy = 'name', sortOrder = 'asc') => {
  const sorted = [...products];
  
  sorted.sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    // Handle price sorting
    if (sortBy === 'price') {
      aValue = parseFloat(aValue) || 0;
      bValue = parseFloat(bValue) || 0;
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

// Cache management
let dataCache = {
  cmsData: null,
  products: null,
  categories: null,
  lastFetch: null,
  cacheDuration: 5 * 60 * 1000 // 5 minutes
};

export const getCachedData = () => {
  const now = Date.now();
  if (dataCache.lastFetch && (now - dataCache.lastFetch) < dataCache.cacheDuration) {
    console.log('📋 Returning cached data');
    return {
      cmsData: dataCache.cmsData || {},
      products: dataCache.products || [],
      categories: dataCache.categories || [],
      fromCache: true
    };
  }
  return null;
};

export const setCachedData = (data) => {
  dataCache = {
    cmsData: data.cmsData,
    products: data.products,
    categories: data.categories,
    lastFetch: Date.now(),
    cacheDuration: dataCache.cacheDuration
  };
  console.log('💾 Data cached successfully');
};

export const clearCache = () => {
  dataCache = {
    cmsData: null,
    products: null,
    categories: null,
    lastFetch: null,
    cacheDuration: 5 * 60 * 1000
  };
  console.log('🗑️ Cache cleared');
};

// Main data service function
export const DataService = {
  fetchAllData,
  fetchCMSData,
  fetchProducts,
  fetchCategories,
  filterProductsByCategory,
  getFeaturedProducts,
  getNewArrivals,
  getProductById,
  getCategoryById,
  searchProducts,
  filterProductsByPrice,
  sortProducts,
  getCachedData,
  setCachedData,
  clearCache
};

export default DataService; 