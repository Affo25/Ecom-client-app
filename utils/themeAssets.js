// Theme assets utility for centralized theme path management
export const THEME_PATH = '/theme2/assets';

/**
 * Get the complete asset URL for a theme asset
 * @param {string} assetPath - The path to the asset relative to theme/assets/
 * @returns {string} - Complete asset URL
 */
export const getThemeAsset = (assetPath) => {
  // Remove leading slash if present to avoid double slashes
  const cleanPath = assetPath.startsWith('/') ? assetPath.substring(1) : assetPath;
  return `${THEME_PATH}/${cleanPath}`;
};

/**
 * Get theme image asset URL
 * @param {string} imagePath - Path relative to theme/assets/images/
 * @returns {string} - Complete image asset URL
 */
export const getThemeImage = (imagePath) => {
  const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
  return `${THEME_PATH}/images/${cleanPath}`;
};

/**
 * Get theme CSS asset URL
 * @param {string} cssPath - Path relative to theme/assets/css/
 * @returns {string} - Complete CSS asset URL
 */
export const getThemeCSS = (cssPath) => {
  const cleanPath = cssPath.startsWith('/') ? cssPath.substring(1) : cssPath;
  return `${THEME_PATH}/css/${cleanPath}`;
};

/**
 * Get theme JavaScript asset URL
 * @param {string} jsPath - Path relative to theme/assets/js/
 * @returns {string} - Complete JavaScript asset URL
 */
export const getThemeJS = (jsPath) => {
  const cleanPath = jsPath.startsWith('/') ? jsPath.substring(1) : jsPath;
  return `${THEME_PATH}/js/${cleanPath}`;
};

/**
 * Default fallback images for different types of content
 */
export const DEFAULT_IMAGES = {
  product: getThemeImage('default-product.png'),
  category: getThemeImage('default-category.png'),
  logo: getThemeImage('logo.png'),
  avatar: getThemeImage('avatar.jpg'),
  banner: getThemeImage('default-banner.jpg'),
};

// Export for backward compatibility
export default {
  THEME_PATH,
  getThemeAsset,
  getThemeImage,
  getThemeCSS,
  getThemeJS,
  DEFAULT_IMAGES,
};