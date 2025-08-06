"use client";
import Link from 'next/link';
import Image from 'next/image';
import { useData } from '../../context/DataContext';

export default function Footer() {
  // Use centralized data management
  const { cmsData, categories, loading, error } = useData();

  // Extract footer data from CMS - based on actual API structure
  const footerData = cmsData?.footer || {};
  const textContent = cmsData?.textContent || {};
  const logoData = cmsData?.logo || {};
  const menusData = cmsData?.menus || {};
  
  const logo = logoData.logoUrl || '/theme2/assets/images/logo.png';
  const companyName = textContent.companyName || 'Your Store';
  const aboutUs = textContent.aboutUs || 'Your trusted online store.';
  const contactInfo = footerData.contactInfo || {};
  const socialLinks = footerData.socialLinks || {};
  const footerMenu = menusData.footerMenu || [];
  const copyright = footerData.copyright || `© ${new Date().getFullYear()} ${companyName}. All rights reserved.`;

  console.log('🦶 Footer - Data extracted:', {
    logo,
    companyName,
    contactInfo,
    socialLinksCount: Object.keys(socialLinks).length,
    footerMenuCount: footerMenu.length,
    categoriesCount: categories.length
  });

  if (loading) {
    return <div className="footer-loading">Loading footer...</div>;
  }

  if (error) {
    console.error('❌ Footer error:', error);
    // Fallback to default footer data
  }

  return (
    <>
      {/* Desktop Footer */}
      <hr className='mt-5 text-secondary' />
      <footer className="footer footer_type_2">
        <div className="footer-middle container">
          <div className="row row-cols-lg-5 row-cols-2">
            {/* Company Info */}
            <div className="footer-column footer-store-info col-12 mb-4 mb-lg-0">
              <div className="logo">
                <Link href="/">
                  <Image
                    src={logo}
                    alt={companyName}
                    width={150}
                    height={50}
                    className="logo__image d-block"
                  />
                </Link>
              </div>
              <p className="footer-address">
                {contactInfo.address || 'Your Business Address'}
              </p>
              <p className="m-0">
                <strong className="fw-medium">{contactInfo.email || 'contact@example.com'}</strong>
              </p>
              <p>
                <strong className="fw-medium">{contactInfo.phone || '+1 (555) 123-4567'}</strong>
              </p>
              
              {/* Social Links */}
              <ul className="social-links list-unstyled d-flex flex-wrap mb-0">
                {socialLinks.facebook && (
                  <li>
                    <a href={socialLinks.facebook} className="footer__social-link d-block" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                      <svg
                        className="svg-icon svg-icon_facebook"
                        width={9}
                        height={15}
                        viewBox="0 0 9 15"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <use href="#icon_facebook" />
                      </svg>
                    </a>
                  </li>
                )}
                {socialLinks.twitter && (
                  <li>
                    <a href={socialLinks.twitter} className="footer__social-link d-block" aria-label="Twitter" target="_blank" rel="noopener noreferrer">
                      <svg
                        className="svg-icon svg-icon_twitter"
                        width={14}
                        height={13}
                        viewBox="0 0 14 13"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <use href="#icon_twitter" />
                      </svg>
                    </a>
                  </li>
                )}
                {socialLinks.instagram && (
                  <li>
                    <a href={socialLinks.instagram} className="footer__social-link d-block" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                      <svg
                        className="svg-icon svg-icon_instagram"
                        width={14}
                        height={13}
                        viewBox="0 0 14 13"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <use href="#icon_instagram" />
                      </svg>
                    </a>
                  </li>
                )}
                {socialLinks.youtube && (
                  <li>
                    <a href={socialLinks.youtube} className="footer__social-link d-block" aria-label="YouTube" target="_blank" rel="noopener noreferrer">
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
              </ul>
            </div>

            {/* Quick Links */}
            <div className="footer-column footer-menu mb-4 mb-lg-0">
              <h6 className="sub-menu__title text-uppercase">Quick Links</h6>
              <ul className="sub-menu__list list-unstyled">
                {footerMenu.map((link, index) => (
                  <li key={link.id || index} className="sub-menu__item">
                    <Link href={link.url} className="menu-link menu-link_us-s">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div className="footer-column footer-menu mb-4 mb-lg-0">
              <h6 className="sub-menu__title text-uppercase">Categories</h6>
              <ul className="sub-menu__list list-unstyled">
                {categories.slice(0, 5).map((category, index) => (
                  <li key={category._id || index} className="sub-menu__item">
                    <Link href={`/products?category=${category.slug}`} className="menu-link menu-link_us-s">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div className="footer-column footer-menu mb-4 mb-lg-0">
              <h6 className="sub-menu__title text-uppercase">Categories</h6>
              <ul className="sub-menu__list list-unstyled">
                {categories.slice(0, 5).map((category) => (
                  <li key={category._id} className="sub-menu__item">
                    <Link href={`/products?category=${category._id}`} className="menu-link menu-link_us-s">
                      {category.name}
                    </Link>
                  </li>
                ))}
                <li className="sub-menu__item">
                  <Link href="/products" className="menu-link menu-link_us-s">
                    Shop All
                  </Link>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="footer-column footer-newsletter mb-4 mb-lg-0">
              <h6 className="sub-menu__title text-uppercase">{footerData.newsletter?.title || 'Newsletter'}</h6>
              <p className="mb-3">{footerData.newsletter?.description || 'Subscribe to get special offers and updates'}</p>
              <form className="newsletter-form" action="/api/newsletter" method="POST">
                <div className="input-group">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Enter your email"
                    aria-label="Email for newsletter"
                    name="email"
                    required
                  />
                  <button className="btn btn-primary" type="submit">
                    Subscribe
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="container d-md-flex align-items-center">
            <span className="footer-copyright me-auto">
              {copyright}
            </span>
            <div className="footer-settings d-md-flex align-items-center">
              <Link href="/privacy-policy">Privacy Policy</Link>
              <span className="mx-2">|</span>
              <Link href="/terms-conditions">Terms & Conditions</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Footer */}
      <footer className="footer-mobile container w-100 px-5 d-md-none bg-body">
        <div className="row text-center">
          <div className="col-4">
            <Link
              href="/"
              className="footer-mobile__link d-flex flex-column align-items-center"
            >
              <svg
                className="d-block"
                width={18}
                height={18}
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <use href="#icon_home" />
              </svg>
              <span>Home</span>
            </Link>
          </div>
          <div className="col-4">
            <Link
              href="/products"
              className="footer-mobile__link d-flex flex-column align-items-center"
            >
              <svg
                className="d-block"
                width={18}
                height={18}
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <use href="#icon_hanger" />
              </svg>
              <span>Shop</span>
            </Link>
          </div>
          <div className="col-4">
            <Link
              href="/wishlist"
              className="footer-mobile__link d-flex flex-column align-items-center"
            >
              <div className="position-relative">
                <svg
                  className="d-block"
                  width={18}
                  height={18}
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <use href="#icon_heart" />
                </svg>
                <span className="wishlist-amount d-block position-absolute js-wishlist-count">
                  3
                </span>
              </div>
              <span>Wishlist</span>
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}