'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useCart } from '../../context/CartContext';
import { useAppData } from '../../hooks/useAppData';
import { API_BASE_URL } from '../../config/api';
import toast from 'react-hot-toast';
import './shop-filters.css';

export default function ShopPage() {
  /* 
   * ✅ CENTRALIZED DATA USAGE
   * This component now uses the centralized data service instead of direct API calls
   * - Data is fetched and cached by DataContext/useAppData hook
   * - Uses UnifiedDataService for consistent data management
   * - Leverages centralized filtering and sorting functions
   * - Benefits from automatic caching and performance optimizations
   */

  const { addToCart } = useCart();
  
  // Get data from centralized data service (includes automatic caching)
  const {
    products,
    categories,
    loading,
    error,
    searchProducts,
    filterProductsByPrice,
    sortProducts,
    getProductsByCategory,
    refreshAllData
  } = useAppData();
  
  // Filter and sort states
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [sortBy, setSortBy] = useState('default'); // default, featured, price-low, price-high, name-az, name-za
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [gridCols, setGridCols] = useState(3); // 2, 3, or 4 columns
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Banner slides data
  const bannerSlides = [
    {
      title: "Women's",
      subtitle: "ACCESSORIES",
      description: "Accessories are the best way to update your look. Add a title edge with new styles and new colors, or go for timeless pieces.",
      bgColor: "#f5e6e0",
      image: "/assets/images/shop/shop_banner3.jpg",
      alt: "Women's accessories"
    },
    {
      title: "Men's",
      subtitle: "FASHION",
      description: "Discover the latest trends in men's fashion. From casual wear to formal attire, find your perfect style.",
      bgColor: "#e8f4fd",
      image: "/theme2/assets/images/about/about-1.jpg",
      alt: "Men's fashion"
    },
    {
      title: "Summer",
      subtitle: "COLLECTION",
      description: "Beat the heat with our amazing summer collection. Light fabrics, vibrant colors, and comfortable designs.",
      bgColor: "#f0f8e6",
      image: "/theme2/assets/images/about/about-1.jpg",
      alt: "Summer collection"
    }
  ];

  // Debug: Log data structure when products or categories change
  useEffect(() => {
    if (products && products.length > 0) {
      console.log('🔍 Shop: Sample product structure:', products[0]);
      console.log('🔍 Shop: Available products:', products.length);
    }
    if (categories && categories.length > 0) {
      console.log('🔍 Shop: Available categories:', categories.map(cat => ({ id: cat._id, name: cat.name })));
    }
  }, [products, categories]);

  // Apply filters and sorting when state changes
  useEffect(() => {
    console.log('🔄 Shop: Applying filters and sorting...', {
      productsCount: products?.length || 0,
      selectedCategory,
      selectedColor, 
      selectedSize,
      priceRange,
      sortBy,
      searchQuery
    });
    applyFiltersAndSorting();
  }, [products, selectedCategory, selectedColor, selectedSize, priceRange, sortBy, searchQuery]);

  // Auto-slide carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [bannerSlides.length]);

  const applyFiltersAndSorting = () => {
    if (!products || products.length === 0) {
      console.log('🔍 Shop: No products available for filtering');
      setFilteredProducts([]);
      return;
    }

    let filtered = [...products];
    console.log('🔍 Shop: Starting with', filtered.length, 'products');

    // Apply search filter using centralized search function
    if (searchQuery.trim()) {
      filtered = searchProducts(filtered, searchQuery);
      console.log('🔍 Shop: After search filter:', filtered.length, 'products');
    }

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(product => {
        const productCategoryId = product.category?._id || product.categoryId || product.category;
        const productCategoryName = product.category?.name;
        
        return productCategoryId === selectedCategory || 
               productCategoryName === selectedCategory ||
               product.category === selectedCategory;
      });
      console.log('🔍 Shop: After category filter:', filtered.length, 'products');
    }

    // Apply color filter
    if (selectedColor) {
      filtered = filtered.filter(product => {
        if (product.colors && Array.isArray(product.colors)) {
          return product.colors.some(color => color.toLowerCase() === selectedColor.toLowerCase());
        }
        if (product.color) {
          return product.color.toLowerCase() === selectedColor.toLowerCase();
        }
        return false;
      });
      console.log('🔍 Shop: After color filter:', filtered.length, 'products');
    }

    // Apply size filter
    if (selectedSize) {
      filtered = filtered.filter(product => {
        if (product.sizes && Array.isArray(product.sizes)) {
          return product.sizes.some(size => size.toLowerCase() === selectedSize.toLowerCase());
        }
        if (product.size) {
          return product.size.toLowerCase() === selectedSize.toLowerCase();
        }
        return false;
      });
      console.log('🔍 Shop: After size filter:', filtered.length, 'products');
    }

    // Apply price range filter - handle both regular price and sale price
    filtered = filtered.filter(product => {
      const regularPrice = parseFloat(product.price) || 0;
      const salePrice = parseFloat(product.sale_price) || 0;
      const effectivePrice = salePrice > 0 ? salePrice : regularPrice;
      
      const inRange = effectivePrice >= priceRange.min && effectivePrice <= priceRange.max;
      return inRange;
    });
    console.log('🔍 Shop: After price filter:', filtered.length, 'products');

    // Apply sorting using centralized function
    if (sortProducts) {
      switch (sortBy) {
        case 'price-low':
          filtered = sortProducts(filtered, 'price', 'asc');
          break;
        case 'price-high':
          filtered = sortProducts(filtered, 'price', 'desc');
          break;
        case 'name-az':
          filtered = sortProducts(filtered, 'name', 'asc');
          break;
        case 'name-za':
          filtered = sortProducts(filtered, 'name', 'desc');
          break;
        case 'date-new':
          filtered = sortProducts(filtered, 'createdAt', 'desc');
          break;
        case 'date-old':
          filtered = sortProducts(filtered, 'createdAt', 'asc');
          break;
        case 'featured':
          // Keep featured products first
          filtered = filtered.sort((a, b) => (b.featured || 0) - (a.featured || 0));
          break;
        case 'default':
        default:
          // Default sorting - no change
          break;
      }
      console.log('🔍 Shop: After sorting by', sortBy, ':', filtered.length, 'products');
    }

    console.log('✅ Shop: Final filtered products:', filtered.length);
    console.log('🔍 Shop: Sample filtered product for debugging:', filtered[0]);
    setFilteredProducts(filtered);
  };

  // Utility functions
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price || 0);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/assets/images/default-product.png';
    if (imagePath.startsWith('http')) return imagePath;
    return `${API_BASE_URL}${imagePath}`;
  };

  const handleAddToCart = (product) => {
    try {
      addToCart(product, 1);
      toast.success(`🛒 ${product.name} added to cart!`, {
        style: {
          border: '1px solid #4ade80',
          padding: '16px',
          color: '#047857',
          backgroundColor: '#f0fdf4',
        },
      });
    } catch (error) {
      toast.error('Failed to add item to cart');
    }
  };

  const handleCategoryFilter = (categoryId) => {
    const newCategory = categoryId === selectedCategory ? '' : categoryId;
    console.log('🔘 Shop: Category filter changed:', { from: selectedCategory, to: newCategory });
    setSelectedCategory(newCategory);
  };

  const handleColorFilter = (color) => {
    const newColor = color === selectedColor ? '' : color;
    console.log('🎨 Shop: Color filter changed:', { from: selectedColor, to: newColor });
    setSelectedColor(newColor);
  };

  const handleSizeFilter = (size) => {
    const newSize = size === selectedSize ? '' : size;
    console.log('📏 Shop: Size filter changed:', { from: selectedSize, to: newSize });
    setSelectedSize(newSize);
  };

  const clearAllFilters = () => {
    console.log('🧹 Shop: Clearing all filters');
    setSelectedCategory('');
    setSelectedColor('');
    setSelectedSize('');
    setPriceRange({ min: 0, max: 100000 });
    setSearchQuery('');
  };

  // Carousel navigation functions
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Loading state
  if (loading) {
    return (
      <main className="pt-90">
        <div className="container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading products...</span>
            </div>
            <p className="mt-3">Loading products from centralized data service...</p>
            <small className="text-muted">Using cached data when available for better performance</small>
          </div>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="pt-90">
        <div className="container">
          <div className="text-center py-5">
            <div className="alert alert-danger">
              <h4>Error Loading Data</h4>
              <p>{error}</p>
              <button onClick={refreshAllData} className="btn btn-primary mt-3">
                Refresh Data
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-90">
      <section className="shop-main container d-flex pt-4 pt-xl-5">
        {/* Shop Sidebar */}
        <div className="shop-sidebar side-sticky bg-body" id="shopFilter">
          <div className="aside-header d-flex d-lg-none align-items-center">
            <h3 className="text-uppercase fs-6 mb-0">Filter By</h3>
            <button className="btn-close-lg js-close-aside btn-close-aside ms-auto" />
          </div>
          <div className="pt-4 pt-lg-0" />
          
          {/* Category Filter */}
          <div className="accordion" id="categories-list">
            <div className="accordion-item mb-4 pb-3">
              <h5 className="accordion-header" id="accordion-heading-1">
                <button
                  className="accordion-button p-0 border-0 fs-5 text-uppercase"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#accordion-filter-1"
                  aria-expanded="true"
                  aria-controls="accordion-filter-1"
                >
                  Product Categories
                  <svg
                    className="accordion-button__icon type2"
                    viewBox="0 0 10 6"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g aria-hidden="true" stroke="none" fillRule="evenodd">
                      <path d="M5.35668 0.159286C5.16235 -0.053094 4.83769 -0.0530941 4.64287 0.159286L0.147611 5.05963C-0.0492049 5.27473 -0.049205 5.62357 0.147611 5.83813C0.344427 6.05323 0.664108 6.05323 0.860924 5.83813L5 1.32706L9.13858 5.83867C9.33589 6.05378 9.65507 6.05378 9.85239 5.83867C10.0492 5.62357 10.0492 5.27473 9.85239 5.06018L5.35668 0.159286Z" />
                    </g>
                  </svg>
                </button>
              </h5>
              <div
                id="accordion-filter-1"
                className="accordion-collapse collapse show border-0"
                aria-labelledby="accordion-heading-1"
                data-bs-parent="#categories-list"
              >
                <div className="accordion-body px-0 pb-0 pt-3">
                  <ul className="list list-inline mb-0">
                    <li className="list-item">
                      <button 
                        onClick={() => handleCategoryFilter('')}
                        className={`menu-link py-1 btn btn-link p-0 text-decoration-none ${!selectedCategory ? 'text-primary fw-bold' : ''}`}
                      >
                        All Categories
                      </button>
                    </li>
                    {categories.map((category) => (
                      <li key={category._id} className="list-item">
                        <button 
                          onClick={() => handleCategoryFilter(category._id)}
                          className={`menu-link py-1 btn btn-link p-0 text-decoration-none ${selectedCategory === category._id ? 'text-primary fw-bold' : ''}`}
                        >
                          {category.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          
          {/* Color Filter */}
          <div className="accordion" id="color-filters">
            <div className="accordion-item mb-4 pb-3">
              <h5 className="accordion-header" id="accordion-heading-2">
                <button
                  className="accordion-button p-0 border-0 fs-5 text-uppercase"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#accordion-filter-2"
                  aria-expanded="true"
                  aria-controls="accordion-filter-2"
                >
                  Color
                  <svg
                    className="accordion-button__icon type2"
                    viewBox="0 0 10 6"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g aria-hidden="true" stroke="none" fillRule="evenodd">
                      <path d="M5.35668 0.159286C5.16235 -0.053094 4.83769 -0.0530941 4.64287 0.159286L0.147611 5.05963C-0.0492049 5.27473 -0.049205 5.62357 0.147611 5.83813C0.344427 6.05323 0.664108 6.05323 0.860924 5.83813L5 1.32706L9.13858 5.83867C9.33589 6.05378 9.65507 6.05378 9.85239 5.83867C10.0492 5.62357 10.0492 5.27473 9.85239 5.06018L5.35668 0.159286Z" />
                    </g>
                  </svg>
                </button>
              </h5>
              <div
                id="accordion-filter-2"
                className="accordion-collapse collapse show border-0"
                aria-labelledby="accordion-heading-2"
                data-bs-parent="#color-filters"
              >
                <div className="accordion-body px-0 pb-0">
                  <div className="d-flex flex-wrap">
                    {['#0a2472', '#d7bb4f', '#282828', '#b1d6e8', '#9c7539', '#d29b48', '#e6ae95', '#d76b67', '#bababa', '#bfdcc4'].map((color, index) => (
                      <button
                        key={index}
                        onClick={() => handleColorFilter(color)}
                        className={`swatch-color js-filter ${selectedColor === color ? 'swatch_active' : ''}`}
                        style={{ 
                          color: color, 
                          backgroundColor: color,
                          border: selectedColor === color ? '2px solid #000' : '1px solid #ddd',
                          width: '25px',
                          height: '25px',
                          borderRadius: '50%',
                          margin: '2px',
                          cursor: 'pointer'
                        }}
                        title={`Color ${color}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Size Filter */}
          <div className="accordion" id="size-filters">
            <div className="accordion-item mb-4 pb-3">
              <h5 className="accordion-header" id="accordion-heading-size">
                <button
                  className="accordion-button p-0 border-0 fs-5 text-uppercase"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#accordion-filter-size"
                  aria-expanded="true"
                  aria-controls="accordion-filter-size"
                >
                  Sizes
                  <svg
                    className="accordion-button__icon type2"
                    viewBox="0 0 10 6"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g aria-hidden="true" stroke="none" fillRule="evenodd">
                      <path d="M5.35668 0.159286C5.16235 -0.053094 4.83769 -0.0530941 4.64287 0.159286L0.147611 5.05963C-0.0492049 5.27473 -0.049205 5.62357 0.147611 5.83813C0.344427 6.05323 0.664108 6.05323 0.860924 5.83813L5 1.32706L9.13858 5.83867C9.33589 6.05378 9.65507 6.05378 9.85239 5.83867C10.0492 5.62357 10.0492 5.27473 9.85239 5.06018L5.35668 0.159286Z" />
                    </g>
                  </svg>
                </button>
              </h5>
              <div
                id="accordion-filter-size"
                className="accordion-collapse collapse show border-0"
                aria-labelledby="accordion-heading-size"
                data-bs-parent="#size-filters"
              >
                <div className="accordion-body px-0 pb-0">
                  <div className="d-flex flex-wrap">
                    {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                      <button
                        key={size}
                        onClick={() => handleSizeFilter(size)}
                        className={`swatch-size btn btn-sm mb-3 me-3 js-filter ${selectedSize === size ? 'btn-primary' : 'btn-outline-light'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Price Range Filter */}
          <div className="accordion" id="price-filters">
            <div className="accordion-item mb-4">
              <h5 className="accordion-header mb-2" id="accordion-heading-price">
                <button
                  className="accordion-button p-0 border-0 fs-5 text-uppercase"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#accordion-filter-price"
                  aria-expanded="true"
                  aria-controls="accordion-filter-price"
                >
                  Price
                  <svg
                    className="accordion-button__icon type2"
                    viewBox="0 0 10 6"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g aria-hidden="true" stroke="none" fillRule="evenodd">
                      <path d="M5.35668 0.159286C5.16235 -0.053094 4.83769 -0.0530941 4.64287 0.159286L0.147611 5.05963C-0.0492049 5.27473 -0.049205 5.62357 0.147611 5.83813C0.344427 6.05323 0.664108 6.05323 0.860924 5.83813L5 1.32706L9.13858 5.83867C9.33589 6.05378 9.65507 6.05378 9.85239 5.83867C10.0492 5.62357 10.0492 5.27473 9.85239 5.06018L5.35668 0.159286Z" />
                    </g>
                  </svg>
                </button>
              </h5>
              <div
                id="accordion-filter-price"
                className="accordion-collapse collapse show border-0"
                aria-labelledby="accordion-heading-price"
                data-bs-parent="#price-filters"
              >
                <div className="price-range__info d-flex align-items-center mt-2">
                  <div className="me-auto">
                    <span className="text-secondary">Min Price: </span>
                    <span className="price-range__min">${priceRange.min}</span>
                  </div>
                  <div>
                    <span className="text-secondary">Max Price: </span>
                    <span className="price-range__max">${priceRange.max}</span>
                  </div>
                </div>
                <div className="mb-2">
                  <input
                    type="range"
                    className="form-range"
                    min="0"
                    max="999"
                    value={priceRange.min}
                    onChange={(e) => {
                      const newMin = parseInt(e.target.value);
                      if (newMin <= priceRange.max) {
                        console.log('💰 Shop: Min price changed:', { from: priceRange.min, to: newMin });
                        setPriceRange({...priceRange, min: newMin});
                      }
                    }}
                  />
                </div>
                <div className="mb-2">
                  <input
                    type="range"
                    className="form-range"
                    min="1"
                    max="1000"
                    value={priceRange.max}
                    onChange={(e) => {
                      const newMax = parseInt(e.target.value);
                      if (newMax >= priceRange.min) {
                        console.log('💰 Shop: Max price changed:', { from: priceRange.max, to: newMax });
                        setPriceRange({...priceRange, max: newMax});
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shop List - Main Content */}
        <div className="shop-list flex-grow-1">
          {/* Shop Banner Carousel */}
          <div className="slideshow slideshow_small slideshow_split">
            <div className="swiper-wrapper position-relative overflow-hidden">
              {bannerSlides.map((slide, index) => (
                <div 
                  key={index}
                  className={`swiper-slide ${index === currentSlide ? 'active' : ''}`}
                  style={{ 
                    display: index === currentSlide ? 'block' : 'none',
                    height: '100%'
                  }}
                >
                  <div className="slide-split h-100 d-block d-md-flex overflow-hidden">
                    <div 
                      className="slide-split_text position-relative d-flex align-items-center"
                      style={{backgroundColor: slide.bgColor}}
                    >
                      <div className="slideshow-text container p-3 p-xl-5">
                        <h2 className="text-uppercase section-title fw-normal mb-3">
                          {slide.title} <br /><strong>{slide.subtitle}</strong>
                        </h2>
                        <p className="mb-0">
                          {slide.description}
                        </p>
                      </div>
                    </div>
                    <div className="slide-split_media position-relative">
                      <div className="slideshow-bg" style={{backgroundColor: slide.bgColor}}>
                        <img 
                          loading="lazy" 
                          src={slide.image} 
                          width={630} 
                          height={450}
                          alt={slide.alt} 
                          className="slideshow-bg__img object-fit-cover" 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Navigation Arrows */}
              <button 
                onClick={prevSlide}
                className="carousel-nav carousel-nav-prev position-absolute start-0 top-50 translate-middle-y bg-white border-0 rounded-circle p-2 shadow-sm"
                style={{ zIndex: 10, left: '20px' }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15,18 9,12 15,6"></polyline>
                </svg>
              </button>
              
              <button 
                onClick={nextSlide}
                className="carousel-nav carousel-nav-next position-absolute end-0 top-50 translate-middle-y bg-white border-0 rounded-circle p-2 shadow-sm"
                style={{ zIndex: 10, right: '20px' }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9,18 15,12 9,6"></polyline>
                </svg>
              </button>
            </div>

            {/* Pagination Dots */}
            <div className="container p-3 p-xl-5">
              <div className="slideshow-pagination d-flex align-items-center justify-content-center position-absolute bottom-0 mb-4 pb-xl-2 w-100">
                {bannerSlides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`swiper-pagination-bullet ${index === currentSlide ? 'swiper-pagination-bullet-active' : ''}`}
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      border: 'none',
                      margin: '0 5px',
                      background: index === currentSlide ? '#fff' : 'rgba(255, 255, 255, 0.5)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      transform: index === currentSlide ? 'scale(1.2)' : 'scale(1)'
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mb-3 pb-2 pb-xl-3" />
          
          {/* Breadcrumb and Controls */}
          <div className="d-flex justify-content-between mb-4 pb-md-2">
            <div className="breadcrumb mb-0 d-none d-md-block flex-grow-1">
              <Link href="/" className="menu-link menu-link_us-s text-uppercase fw-medium">
                Home
              </Link>
              <span className="breadcrumb-separator menu-link fw-medium ps-1 pe-1">
                /
              </span>
              <span className="menu-link menu-link_us-s text-uppercase fw-medium">
                The Shop
              </span>
            </div>

            {/* Shop Controls */}
            <div className="shop-acs d-flex align-items-center justify-content-between justify-content-md-end flex-grow-1">
              <select 
                className="shop-acs__select form-select w-auto border-0 py-0 order-1 order-md-0" 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                name="total-number"
              >
                <option value="default">Default Sorting</option>
                <option value="featured">Featured</option>
                <option value="name-az">Alphabetically, A-Z</option>
                <option value="name-za">Alphabetically, Z-A</option>
                <option value="price-low">Price, low to high</option>
                <option value="price-high">Price, high to low</option>
                <option value="date-old">Date, old to new</option>
                <option value="date-new">Date, new to old</option>
              </select>

              <div className="shop-asc__seprator mx-3 bg-light d-none d-md-block order-md-0" />

              <div className="col-size align-items-center order-1 d-none d-lg-flex">
                <span className="text-uppercase fw-medium me-2">View</span>
                <button 
                  className={`btn-link fw-medium me-2 js-cols-size ${gridCols === 2 ? 'text-primary' : ''}`}
                  onClick={() => setGridCols(2)}
                >
                  2
                </button>
                <button 
                  className={`btn-link fw-medium me-2 js-cols-size ${gridCols === 3 ? 'text-primary' : ''}`}
                  onClick={() => setGridCols(3)}
                >
                  3
                </button>
                <button 
                  className={`btn-link fw-medium js-cols-size ${gridCols === 4 ? 'text-primary' : ''}`}
                  onClick={() => setGridCols(4)}
                >
                  4
                </button>
              </div>

              <div className="shop-filter d-flex align-items-center order-0 order-md-3 d-lg-none">
                <button className="btn-link btn-link_f d-flex align-items-center ps-0 js-open-aside" data-aside="shopFilter">
                  <svg className="d-inline-block align-middle me-2" width={14} height={10} viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <use href="#icon_filter" />
                  </svg>
                  <span className="text-uppercase fw-medium d-inline-block align-middle">Filter</span>
                </button>
              </div>
            </div>
          </div>

          {/* Products Count and Search */}
          <div className="row mb-4">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="col-md-6 d-flex align-items-center">
              <span className="text-muted">
                Showing {filteredProducts.length} of {products.length} products
              </span>
              {(selectedCategory || selectedColor || selectedSize || priceRange.min > 0 || priceRange.max < 1000 || searchQuery) && (
                <button onClick={clearAllFilters} className="btn btn-sm btn-outline-secondary ms-3">
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Products Grid */}
          <div className={`products-grid row row-cols-2 row-cols-md-${gridCols}`} id="products-grid">
            {filteredProducts.length === 0 ? (
              <div className="col-12">
                <div className="text-center py-5">
                  <h4>No products found</h4>
                  <p>Try adjusting your filters or search criteria.</p>
                  <button onClick={clearAllFilters} className="btn btn-primary">
                    Clear Filters
                  </button>
                </div>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div key={product._id} className="product-card-wrapper">
                  <div className="product-card mb-3 mb-md-4 mb-xxl-5">
                    <div className="pc__img-wrapper">
                      <Link href={`/singleproduct?id=${product._id}`}>
                        <img
                          loading="lazy"
                          src={getImageUrl(product.images?.[0])}
                          width={330}
                          height={400}
                          alt={product.name}
                          className="pc__img"
                        />
                      </Link>
                      <button 
                      style={{width: '60%',height: '15%',marginLeft: '35%',marginTop: '10%'}}
                        onClick={() => handleAddToCart(product)}
                        className="pc__atc btn anim_appear-bottom btn position-absolute border-0 text-uppercase fw-medium js-add-cart"
                        title="Add To Cart"
                      >
                        Add To Cart
                      </button>
                    </div>
                    <div className="pc__info position-relative">
                      <p className="pc__category">{product.category?.name || 'Uncategorized'}</p>
                      <h6 className="pc__title">
                        <Link href={`/singleproduct?id=${product._id}`}>{product.name}</Link>
                      </h6>
                      <div className="product-card__price d-flex">
                        {product.sale_price ? (
                          <>
                            <span className="money price price-old">{formatPrice(product.price)}</span>
                            <span className="money price price-sale">{formatPrice(product.sale_price)}</span>
                          </>
                        ) : (
                          <span className="money price">{formatPrice(product.price)}</span>
                        )}
                      </div>
                      
                      {/* Color Swatches */}
                      {product.colors && product.colors.length > 0 && (
                        <div className="d-flex align-items-center mt-1">
                          {product.colors.slice(0, 3).map((color, index) => (
                            <a
                              key={index}
                              href="#"
                              className="swatch-color pc__swatch-color"
                              style={{ color: color }}
                              onClick={(e) => {
                                e.preventDefault();
                                handleColorFilter(color);
                              }}
                            />
                          ))}
                        </div>
                      )}

                      <button className="pc__btn-wl position-absolute top-0 end-0 bg-transparent border-0 js-add-wishlist" title="Add To Wishlist">
                        <svg width={16} height={16} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <use href="#icon_heart" />
                        </svg>
                      </button>
                    </div>

                    {/* Product Labels */}
                    <div className="pc-labels position-absolute top-0 start-0 w-100 d-flex justify-content-between">
                      {product.sale_price && (
                        <div className="pc-labels__right ms-auto">
                          <span className="pc-label pc-label_sale d-block text-white">
                            -{Math.round(((product.price - product.sale_price) / product.price) * 100)}%
                          </span>
                        </div>
                      )}
                      {product.featured && (
                        <div className="pc-labels__left">
                          <span className="pc-label pc-label_new d-block bg-white">NEW</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}