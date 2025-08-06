import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Header from "../component/theme2/Header";
import Footer from "../component/theme2/Footer";
import { DataProvider } from "../context/DataContext";
import { CartProvider } from "../context/CartContext";
import { LoadingProvider } from "../context/LoadingContext";
import { Toaster } from 'react-hot-toast';
import ConditionalLayout from './ConditionalLayout';
import SessionProviderWrapper from '../components/SessionProviderWrapper';
import NavigationLoader from '../components/NavigationLoader';
import LoadingWrapper from '../components/LoadingWrapper';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>Open Market</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta httpEquiv="content-type" content="text/html; charset=utf-8" />
        <meta name="author" content="surfside media" />
        <link
          rel="shortcut icon"
          href="/theme2/assets/images/favicon.ico"
          type="image/x-icon"
        />
        <link rel="preconnect" href="https://fonts.gstatic.com/" />
        <link
          href="https://fonts.googleapis.com/css2?family=Jost:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Allura&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="/theme2/assets/css/plugins/swiper.min.css"
          type="text/css"
        />
        <link rel="stylesheet" href="/theme2/assets/css/style.css" type="text/css" />
        <link rel="stylesheet" href="/theme2/assets/css/custom.css" type="text/css" />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
          integrity="sha512-SfTiTlX6kk+qitfevl/7LibUOeJWlt9rbyDn92a1DqWOw9vWG2MFoays0sgObmWazO5BQPiFucnnEAjpAB+/Sw=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body suppressHydrationWarning={true}>
        <SessionProviderWrapper>
          <DataProvider>
            <CartProvider>
              <LoadingProvider>
                <NavigationLoader />
                <LoadingWrapper />
                <ConditionalLayout>
                  {children}
                </ConditionalLayout>
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 3000,
                    style: {
                      background: '#333',
                      color: '#fff',
                    },
                    success: {
                      duration: 3000,
                      iconTheme: {
                        primary: '#4ade80',
                        secondary: '#fff',
                      },
                    },
                  }}
                />
              </LoadingProvider>
            </CartProvider>
          </DataProvider>
        </SessionProviderWrapper>
        
        {/* Load jQuery first */}
        <Script 
          src="/theme2/assets/js/plugins/jquery.min.js"
          strategy="beforeInteractive"
        />
        
        {/* Load Bootstrap after jQuery */}
        <Script 
          src="/theme2/assets/js/plugins/bootstrap.bundle.min.js"
          strategy="afterInteractive"
        />
        
        {/* Load other plugins */}
        <Script 
          src="/theme2/assets/js/plugins/bootstrap-slider.min.js"
          strategy="afterInteractive"
        />
        
        {/* Load Swiper */}
        <Script 
          src="/theme2/assets/js/plugins/swiper.min.js"
          strategy="afterInteractive"
        />
        
        {/* Load countdown */}
        <Script 
          src="/theme2/assets/js/plugins/countdown.js"
          strategy="afterInteractive"
        />
        
        {/* Load theme.js last */}
        <Script 
          src="/theme2/assets/js/theme.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
