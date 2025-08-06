'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Spinner from '../component/theme2/spinner';

export default function LoadingButton({ 
  children, 
  href, 
  onClick, 
  className = '',
  disabled = false,
  showSpinner = true,
  ...props 
}) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleClick = async (e) => {
    if (disabled || isLoading) return;
    
    setIsLoading(true);
    
    try {
      if (onClick) {
        await onClick(e);
      }
      
      if (href && !e.defaultPrevented) {
        router.push(href);
      }
    } catch (error) {
      console.error('LoadingButton error:', error);
    } finally {
      // Keep loading state for a bit to show transition
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  return (
    <>
      {showSpinner && <Spinner loading={isLoading} />}
      <button 
        className={`${className} ${isLoading ? 'opacity-75' : ''}`}
        onClick={handleClick}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="d-flex align-items-center justify-content-center">
            <i className="fa fa-spinner fa-spin me-2"></i>
            Loading...
          </span>
        ) : (
          children
        )}
      </button>
    </>
  );
}