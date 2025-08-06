'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Spinner from '../component/theme2/spinner';

export default function LoadingLink({ 
  children, 
  href, 
  className = '',
  showSpinner = true,
  prefetch = true,
  ...props 
}) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleClick = (e) => {
    if (href) {
      setIsLoading(true);
      
      // Use router.push for programmatic navigation with loading
      e.preventDefault();
      router.push(href);
      
      // Hide loading after transition
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  return (
    <>
      {showSpinner && <Spinner loading={isLoading} />}
      <Link 
        href={href}
        className={`${className} ${isLoading ? 'opacity-75' : ''}`}
        onClick={handleClick}
        prefetch={prefetch}
        {...props}
      >
        {children}
      </Link>
    </>
  );
}