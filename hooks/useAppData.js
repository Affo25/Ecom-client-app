import { useData } from '../context/DataContext';

/**
 * Custom hook that provides easy access to all application data
 * This hook wraps the DataContext and provides a clean interface
 * for components to access CMS data, products, categories, and utility functions
 */
export const useAppData = () => {
  const {
    // Data
    products,
    cmsData,
    categories,
    loading,
    error,
    
    // Helper functions
    getProductsByCategory,
    getFeaturedProducts,
    getNewArrivals,
    getProductById,
    getCategoryById,
    searchProducts,
    filterProductsByPrice,
    sortProducts,
    getAllProducts,
    
    // Refresh functions
    refreshAllData,
    refreshProducts,
    refreshCmsData,
    refreshCategories,
  } = useData();

  // CMS data helpers
  const getSiteName = () => cmsData?.siteName || 'E-commerce Store';
  const getLogo = () => cmsData?.logo || '/theme2/assets/images/logo.png';
  const getHeaderData = () => cmsData?.header || {};
  const getFooterData = () => cmsData?.footer || {};
  const getMenus = () => cmsData?.menus || [];
  const getSocialLinks = () => cmsData?.socialLinks || {};
  const getBanners = () => cmsData?.banners || [];

  // Product helpers
  const getProductsCount = () => products.length;
  const getCategoriesCount = () => categories.length;
  
  // Featured products (first 8 products)
  const getFeaturedProductsLimited = (limit = 8) => {
    return getFeaturedProducts().slice(0, limit);
  };

  // New arrivals (first 4 products)
  const getNewArrivalsLimited = (limit = 4) => {
    return getNewArrivals().slice(0, limit);
  };

  // Category helpers
  const getCategoriesLimited = (limit = 8) => {
    return categories.slice(0, limit);
  };

  // Search and filter helpers
  const searchAndFilterProducts = (searchTerm, categoryId = null, minPrice = null, maxPrice = null) => {
    let filtered = products;

    // Apply search
    if (searchTerm) {
      filtered = searchProducts(searchTerm);
    }

    // Apply category filter
    if (categoryId) {
      filtered = getProductsByCategory(categoryId);
    }

    // Apply price filter
    if (minPrice !== null && maxPrice !== null) {
      filtered = filterProductsByPrice(minPrice, maxPrice);
    }

    return filtered;
  };

  // Data status helpers
  const hasData = () => !loading && !error && (products.length > 0 || categories.length > 0);
  const hasProducts = () => !loading && !error && products.length > 0;
  const hasCategories = () => !loading && !error && categories.length > 0;
  const hasCmsData = () => !loading && !error && Object.keys(cmsData).length > 0;

  // Error helpers
  const hasErrors = () => error !== null;
  const getErrorMessage = () => error;

  return {
    // Raw data
    products,
    cmsData,
    categories,
    loading,
    error,

    // CMS helpers
    getSiteName,
    getLogo,
    getHeaderData,
    getFooterData,
    getMenus,
    getSocialLinks,
    getBanners,

    // Product helpers
    getProductsCount,
    getFeaturedProducts,
    getFeaturedProductsLimited,
    getNewArrivals,
    getNewArrivalsLimited,
    getProductById,
    getProductsByCategory,

    // Category helpers
    getCategoriesCount,
    getCategoriesLimited,
    getCategoryById,

    // Search and filter
    searchProducts,
    filterProductsByPrice,
    sortProducts,
    searchAndFilterProducts,

    // Data status
    hasData,
    hasProducts,
    hasCategories,
    hasCmsData,
    hasErrors,
    getErrorMessage,

    // Refresh functions
    refreshAllData,
    refreshProducts,
    refreshCmsData,
    refreshCategories,
    getAllProducts,
  };
};

export default useAppData; 