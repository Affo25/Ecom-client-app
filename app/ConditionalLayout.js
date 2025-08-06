'use client';

import { usePathname } from 'next/navigation';
import Header from "../component/theme2/Header";
import Footer from "../component/theme2/Footer";

export default function ConditionalLayout({ children }) {
  const pathname = usePathname();
  
  // Pages where we don't want header and footer
  const authPages = ['/auth/login', '/auth/register', '/login', '/register'];
  const isAuthPage = authPages.includes(pathname);

  if (isAuthPage) {
    // Return children without header/footer for auth pages
    return <>{children}</>;
  }

  // Return children with header/footer for other pages
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}