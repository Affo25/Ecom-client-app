
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, getSession } from 'next-auth/react';
import AuthService from '../../../utils/authService';
import toast from 'react-hot-toast';

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const returnUrl = searchParams.get('returnUrl') || '/';
    
    console.log('🔍 Login: Component loaded with returnUrl:', returnUrl);
    console.log('🔍 Login: All search params:', Object.fromEntries(searchParams.entries()));
    
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Load CSS files
        const loadCSS = (href) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.type = 'text/css';
            document.head.appendChild(link);
            return link;
        };

        // Load JS files
        const loadJS = (src) => {
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            document.body.appendChild(script);
            return script;
        };

        // CSS files
        const cssFiles = [
            '/assets/css/plugins/swiper.min.css',
            '/assets/css/style.css',
            '/assets/css/custom.css'
        ];

        // JS files
        const jsFiles = [
            '/assets/js/plugins/jquery.min.js',
            '/assets/js/plugins/bootstrap.bundle.min.js',
            '/assets/js/plugins/swiper.min.js',
            '/assets/js/theme.js'
        ];

        // Load all CSS files
        const loadedCSS = cssFiles.map(loadCSS);
        
        // Load all JS files
        const loadedJS = jsFiles.map(loadJS);

        // Cleanup function
        return () => {
            // Remove CSS
            loadedCSS.forEach(link => {
                if (link.parentNode) {
                    link.parentNode.removeChild(link);
                }
            });
            
            // Remove JS
            loadedJS.forEach(script => {
                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }
            });
        };
    }, []);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        console.log('🚀 Login attempt with:', { email: formData.email });
        console.log('📍 Return URL:', returnUrl);
        
        try {
            const result = await AuthService.login(formData);
            console.log('📥 Login result:', result);
            
            if (result.success) {
                // Save token if provided - check multiple possible locations
                let token = null;
                if (result.data?.token) {
                    token = result.data.token;
                } else if (result.data?.accessToken) {
                    token = result.data.accessToken;
                } else if (result.token) {
                    token = result.token;
                } else if (result.data?.data?.token) {
                    token = result.data.data.token;
                }

                if (token) {
                    console.log('💾 Saving token from login response');
                    AuthService.saveToken(token);
                    
                    // Verify token was saved
                    const savedToken = localStorage.getItem('authToken');
                    console.log('✅ Token verification - saved:', savedToken ? 'YES' : 'NO');
                } else {
                    console.warn('⚠️ No token found in login response:', result);
                    console.warn('⚠️ Available keys in result.data:', Object.keys(result.data || {}));
                }
                
                toast.success('Login successful! Redirecting...');
                
                // Single, reliable redirect method
                console.log('🔄 Redirecting to:', returnUrl);
                console.log('🔄 Token saved, now redirecting...');
                
                // Use window.location.replace to avoid back button issues
                setTimeout(() => {
                    console.log('� Executing redirect now...');
                    window.location.replace(returnUrl);
                }, 300);
            } else {
                console.error('❌ Login failed:', result.error);
                toast.error(result.error || 'Login failed');
            }
        } catch (error) {
            console.error('💥 Login error:', error);
            toast.error('An unexpected error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            setIsLoading(true);
            console.log('🔍 Google Login: Starting NextAuth Google sign-in...');
            console.log('🔍 Google Login: Return URL:', returnUrl);
            
            // Debug: Check NextAuth configuration
            const debugResponse = await fetch('/api/auth/debug');
            const debugData = await debugResponse.json();
            console.log('🔧 NextAuth Debug Info:', debugData);
            
            if (!debugData.success || !debugData.debug.status.ready) {
                console.error('❌ NextAuth configuration error:', debugData.message);
                toast.error('Authentication service configuration error. Please contact support.');
                setIsLoading(false);
                return;
            }
            
            // Use NextAuth signIn with Google provider
            const result = await signIn('google', {
                callbackUrl: returnUrl,
                redirect: false // Handle redirect manually to sync token
            });
            
            console.log('📥 Google Login: NextAuth result:', result);
            
            if (result?.error) {
                console.error('❌ Google Login failed:', result.error);
                toast.error(`Google login failed: ${result.error}`);
                setIsLoading(false);
            } else if (result?.ok) {
                // Get the session to access user data and token
                const session = await getSession();
                console.log('👤 Google Login: Session data:', session);
                
                if (session?.accessToken) {
                    // Save the access token to localStorage for compatibility with existing auth flow
                    localStorage.setItem('authToken', session.accessToken);
                    console.log('💾 Google Login: Token saved to localStorage');
                }
                
                toast.success('Google login successful! Redirecting...');
                
                // Redirect after successful login
                setTimeout(() => {
                    console.log('🔄 Google Login: Redirecting to:', returnUrl);
                    window.location.replace(returnUrl);
                }, 300);
            } else {
                // If redirect was false and we got a URL, redirect manually
                if (result?.url) {
                    console.log('🔄 Google Login: Manual redirect to:', result.url);
                    window.location.href = result.url;
                } else {
                    console.error('❌ Google Login: No redirect URL provided');
                    toast.error('Login failed - no redirect URL');
                    setIsLoading(false);
                }
            }
            
        } catch (error) {
            console.error('💥 Google Login error:', error);
            toast.error(`Failed to initiate Google login: ${error.message}`);
            setIsLoading(false);
        }
    };

    return (
        <>
            <Head>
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
                    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
                    integrity="sha512-SfTiTlX6kk+qitfevl/7LibUOeJWlt9rbyDn92a1DqWOw9vWG2MFoays0sgObmWazO5BQPiFucnnEAjpAB+/Sw=="
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                />
            </Head>
            
            <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{
                background: '#D3D3D3	',
                fontFamily: 'Jost, sans-serif'
            }}>
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-12 col-sm-8 col-md-6 col-lg-5 col-xl-4">
                            <div className="card shadow-lg border-0" style={{
                                borderRadius: '15px',
                                overflow: 'hidden'
                            }}>
                                <div className="card-body p-0">
                                    {/* Header Section */}
                                    <div className="text-center py-4" style={{
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        color: 'white'
                                    }}>
                                        <h2 className="mb-0 fw-bold text-white">Welcome Back</h2>
                                        <p className="mb-0 mt-2 opacity-75">Sign in to your account</p>
                                    </div>
                                    
                                    {/* Form Section */}
                                    <div className="p-4">
                                        <form
                                            onSubmit={handleSubmit}
                                            name="login-form"
                                            className="needs-validation"
                                            noValidate
                                        >
                                            <div className="form-floating mb-3">
                                                <input 
                                                    id="email"
                                                    type="email"
                                                    className="form-control form-control_gray"
                                                    name="email"  
                                                    required
                                                    autoComplete="email"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                    disabled={isLoading}
                                                    placeholder="Email address"
                                                />
                                                <label htmlFor="email">Email address *</label>
                                            </div>
                                          
                                            <div className="form-floating mb-3">
                                                <input 
                                                    id="password" 
                                                    type="password"
                                                    className="form-control form-control_gray" 
                                                    name="password" 
                                                    required
                                                    autoComplete="current-password"
                                                    value={formData.password}
                                                    onChange={handleInputChange}
                                                    disabled={isLoading}
                                                    placeholder="Password"
                                                />
                                                <label htmlFor="password">Password *</label>
                                            </div>
                                           

                                            <button
                                                className="btn w-100 text-white fw-bold py-3 mb-3"
                                                type="submit"
                                                disabled={isLoading}
                                                style={{
                                                    background: isLoading ? '#6c757d' : 'black',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    fontSize: '16px',
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '1px',
                                                    opacity: isLoading ? 0.7 : 1
                                                }}
                                            >
                                                {isLoading ? (
                                                    <span className="d-flex align-items-center justify-content-center">
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        Signing In...
                                                    </span>
                                                ) : (
                                                    'Sign In'
                                                )}
                                            </button>

                                            {/* Divider */}
                                            <div className="text-center my-4">
                                                <div className="d-flex align-items-center">
                                                    <div className="flex-grow-1" style={{ height: '1px', backgroundColor: '#e1e5e9' }}></div>
                                                    <span className="px-3 text-muted" style={{ fontSize: '14px' }}>OR</span>
                                                    <div className="flex-grow-1" style={{ height: '1px', backgroundColor: '#e1e5e9' }}></div>
                                                </div>
                                            </div>

                                            {/* Google Login Button */}
                                            <button
                                                type="button"
                                                className="btn w-100 mb-4 d-flex align-items-center justify-content-center"
                                                onClick={handleGoogleLogin}
                                                disabled={isLoading}
                                                style={{
                                                    backgroundColor: '#ffffff',
                                                    border: '1px solid #e1e5e9',
                                                    borderRadius: '6px',
                                                    padding: '12px',
                                                    fontSize: '16px',
                                                    fontWeight: '500',
                                                    color: '#333',
                                                    transition: 'all 0.3s ease',
                                                    opacity: isLoading ? 0.5 : 1
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (!isLoading) {
                                                        e.target.style.borderColor = 'black';
                                                        e.target.style.boxShadow = '0 0 0 0.1rem black';
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (!isLoading) {
                                                        e.target.style.borderColor = '#e1e5e9';
                                                        e.target.style.boxShadow = 'none';
                                                    }
                                                }}
                                            >
                                                <svg
                                                    width="20"
                                                    height="20"
                                                    viewBox="0 0 24 24"
                                                    className="me-2"
                                                >
                                                    <path
                                                        fill="#4285F4"
                                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                                    />
                                                    <path
                                                        fill="#34A853"
                                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                                    />
                                                    <path
                                                        fill="#FBBC05"
                                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                                    />
                                                    <path
                                                        fill="#EA4335"
                                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                                    />
                                                </svg>
                                                Continue with Google
                                            </button>

                                            <div className="text-center">
                                                <span className="text-muted">Don't have an account?</span>{' '}
                                                <Link 
                                                    href={returnUrl !== '/' ? `/auth/register?returnUrl=${encodeURIComponent(returnUrl)}` : '/auth/register'}
                                                    className="text-decoration-none fw-bold"
                                                    style={{ color: '#667eea' }}
                                                >
                                                    Sign Up
                                                </Link>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}