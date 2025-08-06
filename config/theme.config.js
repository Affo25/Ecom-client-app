// Theme Configuration
// This file contains the main theme settings and can be modified to switch themes

/**
 * Current active theme configuration
 */
export const CURRENT_THEME = {
  name: 'theme2',
  displayName: 'Theme 2',
  assetsPath: '/theme2/assets',
  version: '1.0.0',
  author: 'Surfside Media'
};

/**
 * Available themes configuration
 * Add new themes here when they become available
 */
export const AVAILABLE_THEMES = {
  theme1: {
    name: 'theme1',
    displayName: 'Theme 1',
    assetsPath: '/theme1/assets',
    version: '1.0.0'
  },
  theme2: {
    name: 'theme2',
    displayName: 'Theme 2',
    assetsPath: '/theme2/assets',
    version: '1.0.0'
  }
};

/**
 * Theme asset paths configuration
 */
export const THEME_PATHS = {
  assets: CURRENT_THEME.assetsPath,
  images: `${CURRENT_THEME.assetsPath}/images`,
  css: `${CURRENT_THEME.assetsPath}/css`,
  js: `${CURRENT_THEME.assetsPath}/js`,
  fonts: `${CURRENT_THEME.assetsPath}/fonts`
};

/**
 * Get asset URL for current theme
 * @param {string} assetType - Type of asset (images, css, js, fonts)
 * @param {string} fileName - Name of the file
 * @returns {string} Complete asset URL
 */
export const getAssetUrl = (assetType, fileName) => {
  const basePath = THEME_PATHS[assetType] || THEME_PATHS.assets;
  return `${basePath}/${fileName}`;
};

/**
 * Default fallback assets
 */
export const DEFAULT_ASSETS = {
  logo: getAssetUrl('images', 'logo.png'),
  favicon: getAssetUrl('images', 'favicon.ico'),
  defaultProduct: getAssetUrl('images', 'default-product.png'),
  defaultCategory: getAssetUrl('images', 'default-category.png'),
  avatar: getAssetUrl('images', 'avatar.jpg')
};

/**
 * Theme CSS files that need to be loaded
 */
export const THEME_CSS_FILES = [
  getAssetUrl('css', 'plugins/swiper.min.css'),
  getAssetUrl('css', 'style.css'),
  getAssetUrl('css', 'custom.css')
];

/**
 * Theme JavaScript files that need to be loaded
 */
export const THEME_JS_FILES = [
  {
    src: getAssetUrl('js', 'plugins/jquery.min.js'),
    strategy: 'beforeInteractive'
  },
  {
    src: getAssetUrl('js', 'plugins/bootstrap.bundle.min.js'),
    strategy: 'afterInteractive'
  },
  {
    src: getAssetUrl('js', 'plugins/bootstrap-slider.min.js'),
    strategy: 'afterInteractive'
  },
  {
    src: getAssetUrl('js', 'plugins/swiper.min.js'),
    strategy: 'afterInteractive'
  },
  {
    src: getAssetUrl('js', 'plugins/countdown.js'),
    strategy: 'afterInteractive'
  },
  {
    src: getAssetUrl('js', 'theme.js'),
    strategy: 'afterInteractive'
  }
];

export default {
  CURRENT_THEME,
  AVAILABLE_THEMES,
  THEME_PATHS,
  getAssetUrl,
  DEFAULT_ASSETS,
  THEME_CSS_FILES,
  THEME_JS_FILES
};