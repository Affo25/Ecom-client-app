import { useEffect } from 'react';

export const useThemeInitialization = () => {
  useEffect(() => {
    const initializeTheme = async () => {
      try {
        // Wait for all required dependencies
        await Promise.all([
          waitForGlobal('jQuery'),
          waitForGlobal('Swiper'),
          waitForGlobal('UomoHelpers'),
          waitForGlobal('Uomo')
        ]);

        // Initialize UomoHelpers
        if (window.UomoHelpers?.updateDeviceSize) {
          window.UomoHelpers.isMobile = window.UomoHelpers.updateDeviceSize();
        }

        // Initialize Uomo class
        if (typeof window.Uomo === 'function') {
          new window.Uomo();
        }

        // Initialize Swiper sliders
        initializeSwiperSliders();

      } catch (error) {
        console.error('Error initializing theme:', error);
      }
    };

    const waitForGlobal = (globalName) => {
      return new Promise((resolve) => {
        const check = () => {
          if (window[globalName]) {
            resolve();
          } else {
            setTimeout(check, 100);
          }
        };
        check();
      });
    };

    const initializeSwiperSliders = () => {
      const swiperContainers = document.querySelectorAll('.js-swiper-slider');
      
      swiperContainers.forEach((container) => {
        if (container.classList.contains('swiper-container-initialized')) {
          return;
        }

        const settings = {
          autoplay: {
            delay: 5000
          },
          slidesPerView: 1,
          effect: "fade",
          loop: true
        };

        // Parse custom settings
        if (container.dataset.settings) {
          try {
            const customSettings = JSON.parse(container.dataset.settings);
            Object.assign(settings, customSettings);
          } catch (e) {
            console.error('Error parsing swiper settings:', e);
          }
        }

        // Add pagination for number pagination
        if (container.classList.contains('swiper-number-pagination')) {
          settings.pagination = {
            el: ".slideshow-pagination",
            type: "bullets",
            clickable: true,
            renderBullet: function(index, className) {
              return '<span class="' + className + '">' + (index + 1).toString().padStart(2, '0') + '</span>';
            }
          };
        }

        // Initialize Swiper
        if (container.querySelectorAll('.swiper-slide').length > 1) {
          new window.Swiper(container, settings);
        } else {
          container.classList.add('swiper-container-initialized');
          const activeSlide = container.querySelector('.swiper-slide');
          if (activeSlide) {
            activeSlide.classList.add('swiper-slide-active');
          }
        }
      });
    };

    // Initialize after a short delay
    const timer = setTimeout(() => {
      initializeTheme();
    }, 100);

    return () => clearTimeout(timer);
  }, []);
}; 