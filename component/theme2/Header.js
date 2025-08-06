"use client";
import Link from 'next/link';
import Image from 'next/image';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { ScaleLoader }  from "react-spinners";



export default function Header() {
  // Use centralized data management
  const { cmsData, loading, error } = useData();
  const { cart } = useCart();


  // Extract header data from CMS - based on actual API structure
  const headerData = cmsData?.header || {};
  const textContent = cmsData?.textContent || {};
  const logoData = cmsData?.logo || {};
  const footerData = cmsData?.footer || {};
  const menusData = cmsData?.menus || {};
  
  const logo = logoData.logoUrl || '/theme2/assets/images/logo.png';
  const siteName = textContent.companyName || headerData.siteName || 'Surfside Media';
  const navigation = menusData.headerMenu || headerData.navigation || [
    { label: 'Home', url: '/' },
    { label: 'Shop', url: '/products' },
    { label: 'About', url: '/about' },
    { label: 'Contact', url: '/contact' }
  ];
  const socialLinks = footerData.socialLinks || headerData.socialLinks || {
    facebook: '#',
    twitter: '#',
    instagram: '#',
    youtube: '#',
    pinterest: '#'
  };

  console.log('🏠 Header - Data extracted:', {
    logo,
    siteName,
    navigationCount: navigation.length,
    socialLinksCount: Object.keys(socialLinks).length,
    cmsDataKeys: Object.keys(cmsData)
  });

  if (loading) {
  return (
       <div className="d-flex justify-content-center align-items-center vh-100 vw-100">
       <ScaleLoader
      style={{ display: 'block', margin: '0 auto' ,borderColor: '#36D7B7'}}
        color="#2445b9"
        loading={loading}
        size={200}
        radius={10}
        speedMultiplier={2}
        aria-label="Loading Spinner"
        data-testid="loader"
      />
    </div>
  );
}


  if (error) {
    console.error('❌ Header error:', error);
    // Fallback to default header data
  }

  return (
    <>
      <div className="header-mobile header_sticky">
        <div className="container d-flex align-items-center h-100">
          <a className="mobile-nav-activator d-block position-relative" href="#">
            <i className="fa fa-bars nav-icon" style={{fontSize: '25px'}}></i>
            <button className="btn-close-lg position-absolute top-0 start-0 w-100" />
          </a>
          <div className="logo">
            <Link href="/">
              <Image
                src={logo}
                alt={siteName}
                width={150}
                height={50}
                className="logo__image d-block"
              />
            </Link>
          </div>
          <Link
            href="/checkout"
            className="header-tools__item header-tools__cart"
          >
            <i className="fa fa-cart-arrow-down" style={{fontSize: '20px'}}></i>
            <span className="cart-amount d-block position-absolute js-cart-items-count">
              {cart.totalItems}
            </span>
          </Link>
        </div>
        <nav className="header-mobile__navigation navigation d-flex flex-column w-100 position-absolute top-100 bg-body overflow-auto">
          <div className="container">
            <form
              action="/products"
              method="GET"
              className="search-field position-relative mt-4 mb-3"
            >
              <div className="position-relative">
                <input
                  className="search-field__input w-100 border rounded-1"
                  type="text"
                  name="search-keyword"
                  placeholder="Search products"
                />
                <button
                  className="btn-icon search-popup__submit pb-0 me-2"
                  type="submit"
                >
                  <i className="fa fa-search d-block" style={{fontSize: '20px',}}></i>
                </button>
                <button
                  className="btn-icon btn-close-lg search-popup__reset pb-0 me-2"
                  type="reset"
                />
              </div>
              <div className="position-absolute start-0 top-100 m-0 w-100">
                <div className="search-result" />
              </div>
            </form>
          </div>
          <div className="container">
            <div className="overflow-hidden">
              <ul className="navigation__list list-unstyled position-relative">
                {navigation.map((item, index) => (
                  <li key={item.id || index} className="navigation__item">
                    <Link href={`/app${item.url}`} className="navigation__link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-top mt-auto pb-2">
            <div className="customer-links container mt-4 mb-2 pb-1">
              <i className="fa fa-user d-inline-block align-middle" style={{fontSize: '20px'}}></i>
              <span className="d-inline-block ms-2 text-uppercase align-middle fw-medium">
                My Account
              </span>
            </div>
            <ul className="container social-links list-unstyled d-flex flex-wrap mb-0">
              {socialLinks.facebook && (
                <li>
                  <a href={socialLinks.facebook} className="footer__social-link d-block ps-0" target="_blank" rel="noopener noreferrer">
                    <i className="fa fa-facebook svg-icon svg-icon_facebook" style={{fontSize: '15px'}}></i>
                  </a>
                </li>
              )}
              {socialLinks.twitter && (
                <li>
                  <a href={socialLinks.twitter} className="footer__social-link d-block" target="_blank" rel="noopener noreferrer">
                    <i className="fa fa-twitter svg-icon svg-icon_twitter" style={{fontSize: '13px'}}></i>
                  </a>
                </li>
              )}
              {socialLinks.instagram && (
                <li>
                  <a href={socialLinks.instagram} className="footer__social-link d-block" target="_blank" rel="noopener noreferrer">
                    <i className="fa fa-instagram svg-icon svg-icon_instagram" style={{fontSize: '13px'}}></i>
                  </a>
                </li>
              )}
              {socialLinks.youtube && (
                <li>
                  <a href={socialLinks.youtube} className="footer__social-link d-block" target="_blank" rel="noopener noreferrer">
                    <svg
                      className="svg-icon svg-icon_youtube"
                      width={16}
                      height={11}
                      viewBox="0 0 16 11"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M15.0117 1.8584C14.8477 1.20215 14.3281 0.682617 13.6992 0.518555C12.5234 0.19043 7.875 0.19043 7.875 0.19043C7.875 0.19043 3.19922 0.19043 2.02344 0.518555C1.39453 0.682617 0.875 1.20215 0.710938 1.8584C0.382812 3.00684 0.382812 5.46777 0.382812 5.46777C0.382812 5.46777 0.382812 7.90137 0.710938 9.07715C0.875 9.7334 1.39453 10.2256 2.02344 10.3896C3.19922 10.6904 7.875 10.6904 7.875 10.6904C7.875 10.6904 12.5234 10.6904 13.6992 10.3896C14.3281 10.2256 14.8477 9.7334 15.0117 9.07715C15.3398 7.90137 15.3398 5.46777 15.3398 5.46777C15.3398 5.46777 15.3398 3.00684 15.0117 1.8584ZM6.34375 7.68262V3.25293L10.2266 5.46777L6.34375 7.68262Z" />
                    </svg>
                  </a>
                </li>
              )}
              {socialLinks.pinterest && (
                <li>
                  <a href={socialLinks.pinterest} className="footer__social-link d-block" target="_blank" rel="noopener noreferrer">
                    <i className="fa fa-pinterest svg-icon svg-icon_pinterest" style={{fontSize: '15px'}}></i>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </nav>
      </div>
      <header id="header" className="header header-fullwidth header-transparent-bg">
        <div className="container">
          <div className="header-desk header-desk_type_1">
            <div className="logo">
              <Link href="/">
                <Image
                  src={logo}
                  alt={siteName}
                  width={150}
                  height={50}
                  className="logo__image d-block"
                />
              </Link>
            </div>
            <nav className="navigation">
              <ul className="navigation__list list-unstyled d-flex">
                {navigation.map((item, index) => (
                  <li key={index} className="navigation__item">
                    <Link href={item.url} className="navigation__link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="header-tools d-flex align-items-center">
              <div className="header-tools__item hover-container">
                <div className="js-hover__open position-relative">
                  <a className="js-search-popup search-field__actor" href="#">
                    <i className="fa fa-search d-block" style={{fontSize: '20px'}}></i>
                    <i className="btn-icon btn-close-lg" />
                  </a>
                </div>
                <div className="search-popup js-hidden-content">
                  <form action="/products" method="GET" className="search-field container">
                    <p className="text-uppercase text-secondary fw-medium mb-4">
                      What are you looking for?
                    </p>
                    <div className="position-relative">
                      <input
                        className="search-field__input search-popup__input w-100 fw-medium"
                        type="text"
                        name="search-keyword"
                        placeholder="Search products"
                      />
                      <button
                        className="btn-icon search-popup__submit"
                        type="submit"
                      >
                        <i className="fa fa-search" style={{fontSize: '20px'}}></i>
                      </button>
                      <button
                        className="btn-icon btn-close-lg search-popup__reset"
                        type="reset"
                      />
                    </div>
                    <div className="search-popup__results">
                      <div className="sub-menu search-suggestion">
                        <h6 className="sub-menu__title fs-base">Quicklinks</h6>
                        <ul className="sub-menu__list list-unstyled">
                          {headerData.quickLinks?.map((link, index) => (
                            <li key={index} className="sub-menu__item">
                              <Link href={link.url} className="menu-link menu-link_us-s">
                                {link.label}
                              </Link>
                            </li>
                          )) || (
                            <>
                              <li className="sub-menu__item">
                                <Link href="/products?new=true" className="menu-link menu-link_us-s">
                                  New Arrivals
                                </Link>
                              </li>
                              <li className="sub-menu__item">
                                <Link href="/products?category=dresses" className="menu-link menu-link_us-s">
                                  Dresses
                                </Link>
                              </li>
                              <li className="sub-menu__item">
                                <Link href="/products?category=accessories" className="menu-link menu-link_us-s">
                                  Accessories
                                </Link>
                              </li>
                            </>
                          )}
                        </ul>
                      </div>
                      <div className="search-result row row-cols-5" />
                    </div>
                  </form>
                </div>
              </div>
              <div className="header-tools__item hover-container">
                <Link href="/account_details" className="header-tools__item">
                  <i className="fa fa-user-o" style={{fontSize: '20px'}}></i>
                </Link>
              </div>
              <Link href="/wishlist" className="header-tools__item">
                <i className="fa fa-heart-o" style={{fontSize: '20px'}}></i>
              </Link>
              <Link href="/checkout" className="header-tools__item header-tools__cart">
                <i className="fa fa-cart-arrow-down" style={{fontSize: '20px'}}></i>
                <span className="cart-amount d-block position-absolute js-cart-items-count">
                  {cart.totalItems}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}