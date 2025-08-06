"use client";
import Image from "next/image";
import { useEffect } from "react";
import MainContent from "../component/theme2/mainContent";

export default function Home() {
  useEffect(() => {
    const initializeSwiper = () => {
      // Wait for Swiper to be available
      if (typeof window.Swiper === 'undefined') {
        setTimeout(initializeSwiper, 100);
        return;
      }

      // Initialize Swiper sliders
      const swiperContainers = document.querySelectorAll('.js-swiper-slider');
      
      swiperContainers.forEach((container) => {
        if (container.classList.contains('swiper-container-initialized')) {
          return;
        }

        const settings = {
          autoplay: {
            delay: 5000,
            disableOnInteraction: false,
          },
          slidesPerView: 1,
          effect: "fade",
          loop: true,
          fadeEffect: {
            crossFade: true
          }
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
          try {
            new window.Swiper(container, settings);
            console.log('Swiper initialized for:', container);
          } catch (error) {
            console.error('Error initializing Swiper:', error);
          }
        } else {
          container.classList.add('swiper-container-initialized');
          const activeSlide = container.querySelector('.swiper-slide');
          if (activeSlide) {
            activeSlide.classList.add('swiper-slide-active');
          }
        }
      });
    };

    // Initialize after a delay to ensure DOM is ready
    setTimeout(initializeSwiper, 1000);
  }, []);

  return (
 <>
 <MainContent/>
 </>
  );
}
