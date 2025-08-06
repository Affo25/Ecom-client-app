"use client";
import { createContext, useContext, useState, useEffect } from 'react';
import UnifiedDataService from '../utils/unifiedDataService';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [cmsData, setCmsData] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all data on component mount
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        console.log('🔄 Starting to fetch data using UnifiedDataService...');
        
        // Fetch data (includes automatic caching)
        const result = await UnifiedDataService.fetchAllData();
        
        console.log('✅ Data fetched successfully:', {
          cmsDataKeys: Object.keys(result.cmsData),
          productsCount: result.products.length,
          categoriesCount: result.categories.length,
          fromCache: result.fromCache,
          hasErrors: result.errors && Object.values(result.errors).some(error => error !== null)
        });

        // Set state with fetched data
        setProducts(result.products);
        setCmsData(result.cmsData);
        setCategories(result.categories);

        // Log detailed CMS structure for debugging
        if (result.cmsData) {
          console.log('🎨 Detailed CMS structure:', {
            header: result.cmsData.header,
            footer: result.cmsData.footer,
            menus: result.cmsData.menus,
            siteName: result.cmsData.siteName,
            logo: result.cmsData.logo,
            socialLinks: result.cmsData.socialLinks
          });
        }

        setError(null);
        
      } catch (err) {
        console.error('❌ Error fetching data:', err);
        console.error('❌ Error details:', {
          message: err.message,
          stack: err.stack
        });
        setError(err.message);
        
        // Set empty arrays/objects to prevent undefined errors
        setProducts([]);
        setCmsData({});
        setCategories([]);
      } finally {
        setLoading(false);
        console.log('🏁 Loading state set to false');
      }
    };

    fetchAllData();
  }, []);

  // Helper functions using UnifiedDataService
  const getProductsByCategory = (categoryId) => {
    const filtered = UnifiedDataService.filterProductsByCategory(products, categoryId);
    console.log(`🔍 Products filtered by category ${categoryId}:`, filtered.length);
    return filtered;
  };

  const getFeaturedProducts = () => {
    const featured = UnifiedDataService.getFeaturedProducts(products);
    console.log('⭐ Featured products count:', featured.length);
    return featured;
  };

  const getNewArrivals = () => {
    const newArrivals = UnifiedDataService.getNewArrivals(products);
    console.log('🆕 New arrivals count:', newArrivals.length);
    return newArrivals;
  };

  const getProductById = (id) => {
    const product = UnifiedDataService.getProductById(products, id);
    console.log(`🔍 Product by ID ${id}:`, product ? 'Found' : 'Not found');
    return product;
  };

  const getCategoryById = (id) => {
    const category = UnifiedDataService.getCategoryById(categories, id);
    console.log(`🔍 Category by ID ${id}:`, category ? 'Found' : 'Not found');
    return category;
  };

  const searchProducts = (searchTerm) => {
    return UnifiedDataService.searchProducts(products, searchTerm);
  };

  const filterProductsByPrice = (minPrice, maxPrice) => {
    return UnifiedDataService.filterProductsByPrice(products, minPrice, maxPrice);
  };

  const sortProducts = (sortBy, sortOrder) => {
    return UnifiedDataService.sortProducts(products, sortBy, sortOrder);
  };

  // Function to refresh all data
  const refreshAllData = async () => {
    try {
      console.log('🔄 Refreshing all data...');
      setLoading(true);
      
      const result = await UnifiedDataService.refreshData();
      
      setProducts(result.products);
      setCmsData(result.cmsData);
      setCategories(result.categories);
      setError(null);
      
      console.log('✅ All data refreshed successfully');
    } catch (err) {
      console.error('❌ Error refreshing data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch all products from API
  const getAllProducts = async () => {
    try {
      console.log('🔄 Fetching all products from API...');
      setLoading(true);
      const result = await UnifiedDataService.fetchProducts();
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      console.log('📦 All products fetched:', result.data);
      setProducts(result.data?.products || []);
      setError(null);
      return result.data?.products || [];
    } catch (err) {
      console.error('❌ Error fetching all products:', err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const value = {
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
    refreshProducts: () => {
      console.log('🔄 Refreshing products...');
      getAllProducts();
    },
    
    refreshCmsData: async () => {
      console.log('🔄 Refreshing CMS data...');
      try {
        const result = await UnifiedDataService.fetchCMSData();
        if (result.error) {
          throw new Error(result.error);
        }
        console.log('🎨 CMS data refreshed:', result.data);
        setCmsData(result.data?.cms || {});
      } catch (err) {
        console.error('❌ Error refreshing CMS data:', err);
        setError(err.message);
      }
    },

    refreshCategories: async () => {
      console.log('🔄 Refreshing categories...');
      try {
        const result = await UnifiedDataService.fetchCategories();
        if (result.error) {
          throw new Error(result.error);
        }
        console.log('📂 Categories refreshed:', result.data);
        setCategories(result.data?.categories || []);
      } catch (err) {
        console.error('❌ Error refreshing categories:', err);
        setError(err.message);
      }
    }
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}; 