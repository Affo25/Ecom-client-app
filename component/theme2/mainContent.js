"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useData } from '../../context/DataContext';
import { useRouter } from 'next/navigation';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function MainContent() {
    const router = useRouter();
    const { addToCart } = useCart();

    const { 
        products, 
        categories, 
        cmsData, 
        loading, 
        error,
        getFeaturedProducts,
        getProductsByCategory 
    } = useData();

     const gotoProduct = (product) => {
    // Store product data in sessionStorage for the single product page to use
    sessionStorage.setItem('selectedProduct', JSON.stringify(product));
    router.push('/singleproduct');
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    toast.success(`🛒 ${product.name} added to cart!`, {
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
    });
  };
    
    // Extract dynamic data from CMS
    const bannerData = cmsData?.banner || {};
    const textContent = cmsData?.textContent || {};
    const bannerImages = bannerData.images || [];
    const bannerHeadline = bannerData.headline || "Welcome to our Store";
    const bannerSubheadline = bannerData.subheadline || "Discover amazing products";
    const bannerCtaText = bannerData.ctaText || "Shop Now";
    const bannerCtaLink = bannerData.ctaLink || "/products";
    
    // Get featured products
    const featuredProducts = getFeaturedProducts();
    
    console.log("🔍 MainContent Dynamic Data:");
    console.log("📦 Products:", products.length);
    console.log("📂 Categories:", categories.length);
    console.log("🎨 Banner Images:", bannerImages.length);
    console.log("⭐ Featured Products:", featuredProducts.length);

    if (loading) {
        console.log("🔄 MainContent: Still loading...");
        return <div className="loading-spinner">Loading...</div>;
    }

    if (error) {
        console.log("❌ MainContent: Error occurred:", error);
        return <div className="error-message">Error: {error}</div>;
    }

    console.log("✅ MainContent: Data loaded successfully", products);

    return (
       <>
       <main>
  <section
    className="swiper-container js-swiper-slider swiper-number-pagination slideshow"
    data-settings='{
  "autoplay": {
    "delay": 5000
  },
  "slidesPerView": 1,
  "effect": "fade",
  "loop": true
}'
  >
    <div className="swiper-wrapper">
      {bannerImages.length > 0 ? bannerImages.map((banner, index) => (
        <div key={banner.id || index} className="swiper-slide">
          <div className="overflow-hidden position-relative h-100">
            <div className="slideshow-character position-absolute bottom-0 pos_right-center">
              <img
                loading="lazy"
                src={banner.url}
                width={542}
                height={733}
                alt={banner.alt || banner.title || 'Banner Image'}
                className="slideshow-character__img animate animate_fade animate_btt animate_delay-9 w-auto h-auto"
              />
              <div className="character_markup type2">
                <p className="text-uppercase font-sofia mark-grey-color animate animate_fade animate_btt animate_delay-10 mb-0">
                  {categories[index % categories.length]?.name || textContent.companyName || 'Featured'}
                </p>
              </div>
            </div>
            <div className="slideshow-text container position-absolute start-50 top-50 translate-middle">
              <h6 className="text_dash text-uppercase fs-base fw-medium animate animate_fade animate_btt animate_delay-3">
                {textContent.tagline || "New Arrivals"}
              </h6>
              <h2 className="h1 fw-normal mb-0 animate animate_fade animate_btt animate_delay-5">
                {bannerHeadline}
              </h2>
              <h2 className="h1 fw-bold animate animate_fade animate_btt animate_delay-5">
                {bannerSubheadline}
              </h2>
              <Link
                href={bannerCtaLink}
                className="btn-link btn-link_lg default-underline fw-medium animate animate_fade animate_btt animate_delay-7"
              >
                {bannerCtaText}
              </Link>
            </div>
          </div>
        </div>
      )) : (
        <div className="swiper-slide">
          <div className="overflow-hidden position-relative h-100">
            <div className="slideshow-character position-absolute bottom-0 pos_right-center">
              <img
                loading="lazy"
                src="/assets/images/home/demo3/slideshow-character1.png"
                width={542}
                height={733}
                alt="Default Banner"
                className="slideshow-character__img animate animate_fade animate_btt animate_delay-9 w-auto h-auto"
              />
              <div className="character_markup type2">
                <p className="text-uppercase font-sofia mark-grey-color animate animate_fade animate_btt animate_delay-10 mb-0">
                  {textContent.companyName || 'Featured'}
                </p>
              </div>
            </div>
            <div className="slideshow-text container position-absolute start-50 top-50 translate-middle">
              <h6 className="text_dash text-uppercase fs-base fw-medium animate animate_fade animate_btt animate_delay-3">
                {textContent.tagline || "New Arrivals"}
              </h6>
              <h2 className="h1 fw-normal mb-0 animate animate_fade animate_btt animate_delay-5">
                {bannerHeadline}
              </h2>
              <h2 className="h1 fw-bold animate animate_fade animate_btt animate_delay-5">
                {bannerSubheadline}
              </h2>
              <Link
                href={bannerCtaLink}
                className="btn-link btn-link_lg default-underline fw-medium animate animate_fade animate_btt animate_delay-7"
              >
                {bannerCtaText}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
    <div className="container">
      <div className="slideshow-pagination slideshow-number-pagination d-flex align-items-center position-absolute bottom-0 mb-5"></div>
    </div>
  </section>
  <div className="container mw-1620 bg-white border-radius-10">
    <div className="mb-3 mb-xl-5 pt-1 pb-4" />
    <section className="category-carousel container">
      <h2 className="section-title text-center mb-3 pb-xl-2 mb-xl-4">
        You Might Like
      </h2>
      <div className="position-relative">
        <div
          className="swiper-container js-swiper-slider"
          data-settings='{
        "autoplay": {
          "delay": 5000
        },
        "slidesPerView": 8,
        "slidesPerGroup": 1,
        "effect": "none",
        "loop": true,
        "navigation": {
          "nextEl": ".products-carousel__next-1",
          "prevEl": ".products-carousel__prev-1"
        },
        "breakpoints": {
          "320": {
            "slidesPerView": 2,
            "slidesPerGroup": 2,
            "spaceBetween": 15
          },
          "768": {
            "slidesPerView": 4,
            "slidesPerGroup": 4,
            "spaceBetween": 30
          },
          "992": {
            "slidesPerView": 6,
            "slidesPerGroup": 1,
            "spaceBetween": 45,
            "pagination": false
          },
          "1200": {
            "slidesPerView": 8,
            "slidesPerGroup": 1,
            "spaceBetween": 60,
            "pagination": false
          }
        }
      }'
        >
          <div className="swiper-wrapper">
            {(categories || []).map((category, index) => (
              <div className="swiper-slide" key={category._id || index}>
                    <img
                        loading="lazy"
                        className="mb-3"
                        src={category.image || '/assets/images/default-category.png'}
                        width={100}
                        height={100}
                        alt={category.name}
                        style={{
                            width: '100px',
                            height: '100px',
                            objectFit: 'cover',
                            borderRadius: '50%',
                        }}
                    />


                <div className="text-center">
                  <Link href={`/products?category=${category.slug}`} className="menu-link fw-medium">
                    {category.name}
                    <br />
                  </Link>
                </div>
              </div>
            ))}
           
          </div>
          {/* /.swiper-wrapper */}
        </div>
        {/* /.swiper-container js-swiper-slider */}
        <div className="products-carousel__prev products-carousel__prev-1 position-absolute top-50 d-flex align-items-center justify-content-center">
          <svg
            width={25}
            height={25}
            viewBox="0 0 25 25"
            xmlns="http://www.w3.org/2000/svg"
          >
            <use href="#icon_prev_md" />
          </svg>
        </div>
        {/* /.products-carousel__prev */}
        <div className="products-carousel__next products-carousel__next-1 position-absolute top-50 d-flex align-items-center justify-content-center">
          <svg
            width={25}
            height={25}
            viewBox="0 0 25 25"
            xmlns="http://www.w3.org/2000/svg"
          >
            <use href="#icon_next_md" />
          </svg>
        </div>
        {/* /.products-carousel__next */}
      </div>
      {/* /.position-relative */}
    </section>
    <div className="mb-3 mb-xl-5 pt-1 pb-4" />
    <section className="hot-deals container">
      <h2 className="section-title text-center mb-3 pb-xl-3 mb-xl-4">
        Hot Deals
      </h2>
      <div className="row">
        <div className="col-md-6 col-lg-4 col-xl-20per d-flex align-items-center flex-column justify-content-center py-4 align-items-md-start">
          <h2>{textContent.tagline || "Special Sale"}</h2>
          <h2 className="fw-bold">Up to 60% Off</h2>
          <div
            className="position-relative d-flex align-items-center text-center pt-xxl-4 js-countdown mb-3"
            data-date="18-3-2024"
            data-time="06:50"
          >
            <div className="day countdown-unit">
              <span className="countdown-num d-block" />
              <span className="countdown-word text-uppercase text-secondary">
                Days
              </span>
            </div>
            <div className="hour countdown-unit">
              <span className="countdown-num d-block" />
              <span className="countdown-word text-uppercase text-secondary">
                Hours
              </span>
            </div>
            <div className="min countdown-unit">
              <span className="countdown-num d-block" />
              <span className="countdown-word text-uppercase text-secondary">
                Mins
              </span>
            </div>
            <div className="sec countdown-unit">
              <span className="countdown-num d-block" />
              <span className="countdown-word text-uppercase text-secondary">
                Sec
              </span>
            </div>
          </div>
          <Link
            href="/products"
            className="btn-link default-underline text-uppercase fw-medium mt-3"
          >
            View All
          </Link>
        </div>
        <div className="col-md-6 col-lg-8 col-xl-80per">
          <div className="position-relative">
            <div
              className="swiper-container js-swiper-slider"
              data-settings='{
            "autoplay": {
              "delay": 5000
            },
            "slidesPerView": 4,
            "slidesPerGroup": 4,
            "effect": "none",
            "loop": false,
            "breakpoints": {
              "320": {
                "slidesPerView": 2,
                "slidesPerGroup": 2,
                "spaceBetween": 14
              },
              "768": {
                "slidesPerView": 2,
                "slidesPerGroup": 3,
                "spaceBetween": 24
              },
              "992": {
                "slidesPerView": 3,
                "slidesPerGroup": 1,
                "spaceBetween": 30,
                "pagination": false
              },
              "1200": {
                "slidesPerView": 4,
                "slidesPerGroup": 1,
                "spaceBetween": 30,
                "pagination": false
              }
            }
          }'
            >
              <div className="swiper-wrapper">
                {featuredProducts.slice(0, 8).map((product, index) => (
                  <div key={product._id || index} className="swiper-slide product-card product-card_style3">
                    <div className="pc__img-wrapper">
                      <Link 
                        href={`/singleproduct`}
                        onClick={() => gotoProduct(product)}
                      >
                        <img
                          loading="lazy"
                          src={product.images?.[0] || '/theme2/assets/images/default-product.png'}
                          width={258}
                          height={313}
                          alt={product.name}
                          className="pc__img"
                        />
                        {product.images?.[1] && (
                          <img
                            loading="lazy"
                            src={product.images[1]}
                            width={258}
                            height={313}
                            alt={product.name}
                            className="pc__img pc__img-second"
                          />
                        )}
                      </Link>
                    </div>
                    <div className="pc__info position-relative">
                      <h6 className="pc__title">
                        <Link 
                          href={`/singleproduct`}
                          onClick={() => gotoProduct(product)}
                        >
                          {product.name}
                        </Link>
                      </h6>
                      <div className="product-card__price d-flex">
                        {product.sale_price && product.sale_price < product.price ? (
                          <>
                            <span className="money price text-secondary">${product.sale_price}</span>
                            <span className="money price__old ms-2">${product.price}</span>
                          </>
                        ) : (
                          <span className="money price text-secondary">${product.price}</span>
                        )}
                      </div>
                      <div className="anim_appear-bottom position-absolute bottom-0 start-0 d-none d-sm-flex align-items-center bg-body">
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="btn-link btn-link_lg me-4 text-uppercase fw-medium"
                          title="Add To Cart"
                        >
                          Add To Cart
                        </button>
                        <button
                          onClick={() => gotoProduct(product)}
                          className="btn-link btn-link_lg me-4 text-uppercase fw-medium"
                          title="Quick view"
                        >
                          <span className="d-none d-xxl-block">Quick View</span>
                          <span className="d-block d-xxl-none">
                            <svg
                              width={18}
                              height={18}
                              viewBox="0 0 18 18"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <use href="#icon_view" />
                            </svg>
                          </span>
                        </button>
                        <button
                          className="pc__btn-wl bg-transparent border-0 js-add-wishlist"
                          title="Add To Wishlist"
                        >
                          <svg
                            width={16}
                            height={16}
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <use href="#icon_heart" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {/* /.swiper-wrapper */}
            </div>
            {/* /.swiper-container js-swiper-slider */}
          </div>
          {/* /.position-relative */}
        </div>
      </div>
      {/* /.row */}
      <div className="text-center mt-2">
        <Link
          className="btn-link btn-link_lg default-underline text-uppercase fw-medium"
          href="/products"
        >
          Load More
        </Link>
      </div>
    </section>
    <div className="mb-3 mb-xl-5 pt-1 pb-4" />
    <section className="products-grid container">
      <h2 className="section-title text-center mb-3 pb-xl-3 mb-xl-4">
        Our Trending
      </h2>
      <div className="row">
        {products.slice(0, 8).map((product, index) => (
          <div key={product._id || index} className="col-6 col-md-4 col-lg-3">
            <div className="product-card product-card_style3 mb-3 mb-md-4 mb-xxl-5">
              <div className="pc__img-wrapper">
                <Link 
                  href={`/singleproduct`}
                  onClick={() => gotoProduct(product)}
                >
                  <img
                    loading="lazy"
                    src={product.images?.[0] || '/assets/images/default-product.png'}
                    width={258}
                    height={313}
                    alt={product.name}
                    className="pc__img"
                  />
                  {product.images?.[1] && (
                    <img
                      loading="lazy"
                      src={product.images[1]}
                      width={258}
                      height={313}
                      alt={product.name}
                      className="pc__img pc__img-second"
                    />
                  )}
                </Link>
              </div>
              <div className="pc__info position-relative">
                <h6 className="pc__title">
                  <Link 
                    href={`/singleproduct`}
                    onClick={() => gotoProduct(product)}
                  >
                    {product.name}
                  </Link>
                </h6>
                <div className="product-card__price d-flex">
                  {product.sale_price && product.sale_price < product.price ? (
                    <>
                      <span className="money price text-secondary">${product.sale_price}</span>
                      <span className="money price__old ms-2">${product.price}</span>
                    </>
                  ) : (
                    <span className="money price text-secondary">${product.price}</span>
                  )}
                </div>
                <div className="anim_appear-bottom position-absolute bottom-0 start-0 d-none d-sm-flex align-items-center bg-body">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="btn-link btn-link_lg me-4 text-uppercase fw-medium"
                    title="Add To Cart"
                  >
                    Add To Cart
                  </button>
                  <button
                    onClick={() => gotoProduct(product)}
                    className="btn-link btn-link_lg me-4 text-uppercase fw-medium"
                    title="Quick view"
                  >
                    <span className="d-none d-xxl-block">Quick View</span>
                    <span className="d-block d-xxl-none">
                      <svg
                        width={18}
                        height={18}
                        viewBox="0 0 18 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <use href="#icon_view" />
                      </svg>
                    </span>
                  </button>
                  <button
                    className="pc__btn-wl bg-transparent border-0 js-add-wishlist"
                    title="Add To Wishlist"
                  >
                    <svg
                      width={16}
                      height={16}
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <use href="#icon_heart" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* /.row */}
      <div className="text-center mt-2">
        <Link
          className="btn-link btn-link_lg default-underline text-uppercase fw-medium"
          href="/products"
        >
          Load More
        </Link>
      </div>
    </section>
  </div>
  <div className="mb-3 mb-xl-5 pt-1 pb-4" />
</main>

       </>
    );
}