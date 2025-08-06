'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export const useNavigationLoader = () => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const navigateWithLoader = (url) => {
    setIsLoading(true);
    
    // Use a timeout to ensure the loader shows
    setTimeout(() => {
      router.push(url);
      
      // Hide loader after navigation
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    }, 100);
  };

  return {
    isLoading,
    navigateWithLoader,
    setIsLoading
  };
};