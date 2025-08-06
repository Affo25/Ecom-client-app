'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '../../context/CartContext'
import toast from 'react-hot-toast'

export default function SingleProductPage() {
  const router = useRouter()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')

  useEffect(() => {
    // Get product data from sessionStorage
    const storedProduct = sessionStorage.getItem('selectedProduct')
    if (storedProduct) {
      const productData = JSON.parse(storedProduct)
      setProduct(productData)
      console.log('🛍️ Single Product Page - Loaded product:', productData)
    } else {
      // If no product data, redirect to home
      console.log('❌ No product data found, redirecting to home')
      router.push('/')
    }
  }, [router])

  const handleQuantityChange = (action) => {
    if (action === 'increase') {
      setQuantity(prev => prev + 1)
    } else if (action === 'decrease' && quantity > 1) {
      setQuantity(prev => prev - 1)
    }
  }

  const handleAddToCart = () => {
    if (!product) return
    
    addToCart(product, quantity, selectedSize, selectedColor)
    
    let message = `🛒 Added ${quantity} x ${product.name} to cart!`
    if (selectedSize || selectedColor) {
      message += ' ('
      if (selectedSize) message += `Size: ${selectedSize}`
      if (selectedSize && selectedColor) message += ', '
      if (selectedColor) message += `Color: ${selectedColor}`
      message += ')'
    }
    
    toast.success(message, {
      style: {
        border: '1px solid #4ade80',
        padding: '16px',
        color: '#047857',
        backgroundColor: '#f0fdf4',
      },
      iconTheme: {
        primary: '#4ade80',
        secondary: '#FFFAEE',
      },
    })
  }

  if (!product) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading product...</p>
        </div>
      </div>
    )
  }

  const productImages = product.images || ['/theme2/assets/images/default-product.png']
  const currentPrice = product.sale_price || product.price
  const originalPrice = product.sale_price ? product.price : null

  return (
    <main className="pt-90">
      <div className="mb-md-1 pb-md-3" />
      <section className="product-single container">
        <div className="row">
          {/* Product Images */}
          <div className="col-lg-7">
            <div className="product-single__media">
              <div className="product-single__image">
                <div className="swiper-container">
                  <div className="swiper-wrapper">
                    <div className="swiper-slide product-single__image-item">
                      <img
                        loading="lazy"
                        className="h-auto w-100"
                        src={productImages[selectedImage]}
                        width={674}
                        height={674}
                        alt={product.name}
                        style={{objectFit: 'cover'}}
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Thumbnail Images */}
              {productImages.length > 1 && (
                <div className="product-single__thumbnail mt-3">
                  <div className="d-flex gap-2 flex-wrap">
                    {productImages.map((image, index) => (
                      <div 
                        key={index}
                        className={`thumbnail-item ${selectedImage === index ? 'active' : ''}`}
                        onClick={() => setSelectedImage(index)}
                        style={{cursor: 'pointer'}}
                      >
                        <img
                          loading="lazy"
                          className="h-auto"
                          src={image}
                          width={104}
                          height={104}
                          alt={`${product.name} ${index + 1}`}
                          style={{
                            objectFit: 'cover',
                            border: selectedImage === index ? '2px solid #007bff' : '1px solid #ddd',
                            borderRadius: '4px'
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="col-lg-5">
            <div className="d-flex justify-content-between mb-4 pb-md-2">
              <div className="breadcrumb mb-0 d-none d-md-block flex-grow-1">
                <Link href="/" className="menu-link menu-link_us-s text-uppercase fw-medium">
                  Home
                </Link>
                <span className="breadcrumb-separator menu-link fw-medium ps-1 pe-1">/</span>
                <Link href="/shop" className="menu-link menu-link_us-s text-uppercase fw-medium">
                  Shop
                </Link>
                <span className="breadcrumb-separator menu-link fw-medium ps-1 pe-1">/</span>
                <span className="menu-link menu-link_us-s text-uppercase fw-medium text-secondary">
                  {product.name}
                </span>
              </div>
            </div>

            <h1 className="product-single__name">{product.name}</h1>
            
            {/* Rating */}
            <div className="product-single__rating mb-3">
              <div className="reviews-group d-flex">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="fa fa-star text-warning" style={{fontSize: '14px'}}></i>
                ))}
              </div>
              <span className="reviews-note text-lowercase text-secondary ms-1">
                {product.reviews || 0} reviews
              </span>
            </div>

            {/* Price */}
            <div className="product-single__price mb-4">
              <span className="current-price fs-4 fw-bold">${currentPrice}</span>
              {originalPrice && (
                <span className="old-price text-decoration-line-through text-secondary ms-2">
                  ${originalPrice}
                </span>
              )}
            </div>

            {/* Description */}
            <div className="product-single__description mb-4">
              <p className="mb-3">
                {product.description || product.short_description || 'No description available for this product.'}
              </p>
            </div>

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="product-single__options mb-4">
                <div className="product-single__option">
                  <label className="option-label fw-medium">Size:</label>
                  <div className="option-variants d-flex gap-2 mt-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={`btn btn-outline-dark ${selectedSize === size ? 'active' : ''}`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="product-single__options mb-4">
                <div className="product-single__option">
                  <label className="option-label fw-medium">Color:</label>
                  <div className="option-variants d-flex gap-2 mt-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`btn btn-outline-dark ${selectedColor === color ? 'active' : ''}`}
                        onClick={() => setSelectedColor(color)}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quantity and Add to Cart */}
            <div className="product-single__addtocart">
              <div className="qty-control position-relative d-inline-block me-3">
                <input
                  type="number"
                  name="quantity"
                  value={quantity}
                  min={1}
                  className="qty-control__number text-center form-control"
                  style={{width: '80px'}}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                />
                <div className="qty-control__reduce" onClick={() => handleQuantityChange('decrease')}>
                  <i className="fa fa-minus"></i>
                </div>
                <div className="qty-control__increase" onClick={() => handleQuantityChange('increase')}>
                  <i className="fa fa-plus"></i>
                </div>
              </div>
              
              <button
                type="button"
                className="btn btn-primary btn-addtocart js-open-aside"
                onClick={handleAddToCart}
              >
                Add to Cart
              </button>
            </div>

            {/* Product Meta */}
            <div className="product-single__meta-info mt-4">
              <div className="meta-item">
                <label className="fw-medium">SKU:</label>
                <span className="ms-2">{product.sku || product._id}</span>
              </div>
              {product.category && (
                <div className="meta-item">
                  <label className="fw-medium">Category:</label>
                  <span className="ms-2">{product.category}</span>
                </div>
              )}
              <div className="meta-item">
                <label className="fw-medium">Stock:</label>
                <span className={`ms-2 ${product.stock > 0 ? 'text-success' : 'text-danger'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>
            </div>

            {/* Social Share */}
            <div className="product-single__share mt-4">
              <span className="fw-medium me-3">Share:</span>
              <div className="d-inline-flex gap-2">
                <a href="#" className="btn btn-sm btn-outline-secondary">
                  <i className="fa fa-facebook"></i>
                </a>
                <a href="#" className="btn btn-sm btn-outline-secondary">
                  <i className="fa fa-twitter"></i>
                </a>
                <a href="#" className="btn btn-sm btn-outline-secondary">
                  <i className="fa fa-pinterest"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Product Info Tabs */}
      <section className="product-single__details-tab container mt-5">
        <div className="row">
          <div className="col-lg-12">
            <div className="product-single__details-tab">
              <ul className="nav nav-tabs" role="tablist">
                <li className="nav-item" role="presentation">
                  <a
                    className="nav-link nav-link_underscore active"
                    id="tab-description-tab"
                    data-bs-toggle="tab"
                    href="#tab-description"
                    role="tab"
                    aria-controls="tab-description"
                    aria-selected="true"
                  >
                    Description
                  </a>
                </li>
                <li className="nav-item" role="presentation">
                  <a
                    className="nav-link nav-link_underscore"
                    id="tab-additional-info-tab"
                    data-bs-toggle="tab"
                    href="#tab-additional-info"
                    role="tab"
                    aria-controls="tab-additional-info"
                    aria-selected="false"
                  >
                    Additional Information
                  </a>
                </li>
                <li className="nav-item" role="presentation">
                  <a
                    className="nav-link nav-link_underscore"
                    id="tab-reviews-tab"
                    data-bs-toggle="tab"
                    href="#tab-reviews"
                    role="tab"
                    aria-controls="tab-reviews"
                    aria-selected="false"
                  >
                    Reviews ({product.reviews || 0})
                  </a>
                </li>
              </ul>
              <div className="tab-content">
                <div
                  className="tab-pane fade show active"
                  id="tab-description"
                  role="tabpanel"
                  aria-labelledby="tab-description-tab"
                >
                  <div className="product-single__description">
                    <p>{product.description || product.short_description || 'No detailed description available for this product.'}</p>
                  </div>
                </div>
                <div
                  className="tab-pane fade"
                  id="tab-additional-info"
                  role="tabpanel"
                  aria-labelledby="tab-additional-info-tab"
                >
                  <div className="product-single__addtional-info">
                    <div className="item">
                      <label className="h6">Weight</label>
                      <span>{product.weight || 'N/A'}</span>
                    </div>
                    <div className="item">
                      <label className="h6">Dimensions</label>
                      <span>{product.dimensions || 'N/A'}</span>
                    </div>
                    <div className="item">
                      <label className="h6">Materials</label>
                      <span>{product.materials || 'N/A'}</span>
                    </div>
                  </div>
                </div>
                <div
                  className="tab-pane fade"
                  id="tab-reviews"
                  role="tabpanel"
                  aria-labelledby="tab-reviews-tab"
                >
                  <div className="product-single__reviews">
                    <div className="reviews-list">
                      <p>No reviews yet. Be the first to review this product!</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}