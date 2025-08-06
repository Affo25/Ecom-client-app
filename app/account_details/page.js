'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import AuthService from '../../utils/authService';

export default function AccountDetailsPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMethod, setAuthMethod] = useState(null); // 'nextauth' or 'api'
  
  // NextAuth session hook for Google login
  const { data: session, status: sessionStatus } = useSession();

  // Load user profile on component mount (without authentication requirement)
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        console.log('🔄 Starting profile load process...');
        console.log('🔍 NextAuth session status:', sessionStatus);
        console.log('🔍 NextAuth session data:', session);
        
        // Check NextAuth session first (Google login)
        if (sessionStatus === 'authenticated' && session?.user) {
          console.log('✅ NextAuth session found - Google user');
          setUser({
            id: session.user.id || 'google-user',
            name: session.user.name,
            username: session.user.name,
            email: session.user.email,
            image: session.user.image,
            role: 'customer',
            provider: session.provider || 'google',
            authMethod: 'google'
          });
          setIsAuthenticated(true);
          setAuthMethod('nextauth');
          setIsLoading(false);
          return;
        }
        
        // If no NextAuth session, check API authentication (regular login)
        const authCheck = AuthService.isAuthenticated();
        console.log('🔍 API Auth check result:', authCheck);
        
        if (authCheck) {
          console.log('🔄 Attempting to fetch API profile...');
          const result = await AuthService.getProfile();
          console.log('📥 API Profile fetch result:', result);
          
          if (result.success && result.data) {
            const userData = result.data.admin || result.data.user || result.data;
            console.log('✅ API User data extracted:', userData);
            setUser({
              ...userData,
              authMethod: 'api'
            });
            setIsAuthenticated(true);
            setAuthMethod('api');
          } else {
            console.log('❌ Failed to fetch API profile:', result.error);
            setIsAuthenticated(false);
            setAuthMethod(null);
          }
        } else {
          console.log('❌ No authentication found');
          setIsAuthenticated(false);
          setAuthMethod(null);
        }
      } catch (error) {
        console.error('💥 Error in loadUserProfile:', error);
        setIsAuthenticated(false);
        setAuthMethod(null);
      } finally {
        setIsLoading(false);
      }
    };

    // Only start loading if NextAuth has finished checking
    if (sessionStatus !== 'loading') {
      loadUserProfile();
    }
  }, [session, sessionStatus]);

  // Handle logout
  const handleLogout = async () => {
    try {
      if (authMethod === 'nextauth') {
        // NextAuth logout (Google users)
        const { signOut } = await import('next-auth/react');
        await signOut({ callbackUrl: '/' });
      } else if (authMethod === 'api') {
        // API logout (regular users)
        await AuthService.logout();
        AuthService.removeToken();
      }
      
      setUser(null);
      setIsAuthenticated(false);
      setAuthMethod(null);
      // Don't redirect, just update the state
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if API call fails
      if (authMethod === 'api') {
        AuthService.removeToken();
      }
      setUser(null);
      setIsAuthenticated(false);
      setAuthMethod(null);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="pt-90">
      <div className="mb-4 pb-4"></div>
      <section className="my-account container">
        <h2 className="page-title">Account Details</h2>
        
      

        {/* Show different content based on authentication status */}
        {isAuthenticated && user ? (
          <>
            {/* Welcome Message for authenticated users */}
            <div className="welcome-message mb-4">
              <div className={`alert ${authMethod === 'nextauth' ? 'alert-info' : 'alert-success'}`}>
                <div className="d-flex align-items-center">
                  <div className="flex-grow-1">
                    <h5 className="mb-1">Welcome, {user.username || user.name}!</h5>
                    <small>View your account details and information below.</small>
                  </div>
                  <div className="ms-3">
                    {authMethod === 'nextauth' ? (
                      <span className="badge bg-primary">
                        <i className="fab fa-google me-1"></i>
                        Google Account
                      </span>
                    ) : (
                      <span className="badge bg-success">
                        <i className="fas fa-user me-1"></i>
                        Platform Account
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-3">
                <ul className="account-nav">
                  <li><Link href="/account" className="menu-link menu-link_us-s">Dashboard</Link></li>
                  <li><Link href="/account/orders" className="menu-link menu-link_us-s">Orders</Link></li>
                  <li><Link href="/account/address" className="menu-link menu-link_us-s">Addresses</Link></li>
                  <li><Link href="/account_details" className="menu-link menu-link_us-s menu-link_active">Account Details</Link></li>
                  <li><Link href="/account/wishlist" className="menu-link menu-link_us-s">Wishlist</Link></li>
                  <li><button onClick={handleLogout} className="menu-link menu-link_us-s btn btn-link p-0 border-0 text-start w-100">Logout</button></li>
                </ul>
              </div>
              
              <div className="col-lg-9">
                <div className="page-content my-account__details">
                  <div className="account-details-display">
                    <div className="row">
                      {/* Profile Information Section */}
                      <div className="col-12">
                        <h5 className="text-uppercase mb-4">Profile Information</h5>
                      </div>
                      
                      {/* Profile Picture (for Google users) */}
                      {authMethod === 'nextauth' && user.image && (
                        <div className="col-md-12">
                          <div className="info-card mb-4">
                            <div className="card">
                              <div className="card-body text-center">
                                <h6 className="card-title text-muted">Profile Picture</h6>
                                <img 
                                  src={user.image} 
                                  alt="Profile Picture" 
                                  className="rounded-circle"
                                  style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Profile Info Cards */}
                      <div className="col-md-6">
                        <div className="info-card mb-4">
                          <div className="card h-100">
                            <div className="card-body">
                              <h6 className="card-title text-muted">Full Name</h6>
                              <p className="card-text fs-5">{user.username || user.name || 'Not provided'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="col-md-6">
                        <div className="info-card mb-4">
                          <div className="card h-100">
                            <div className="card-body">
                              <h6 className="card-title text-muted">Email Address</h6>
                              <p className="card-text fs-5">{user.email || 'Not provided'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Mobile Number - Only show for API users or if available */}
                      {(authMethod === 'api' || user.mobile || user.phone) && (
                        <div className="col-md-6">
                          <div className="info-card mb-4">
                            <div className="card h-100">
                              <div className="card-body">
                                <h6 className="card-title text-muted">Mobile Number</h6>
                                <p className="card-text fs-5">
                                  {user.mobile || user.phone || 
                                    (authMethod === 'nextauth' ? 'Not available via Google' : 'Not provided')}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="col-md-6">
                        <div className="info-card mb-4">
                          <div className="card h-100">
                            <div className="card-body">
                              <h6 className="card-title text-muted">Account Type</h6>
                              <p className="card-text fs-5">
                                {authMethod === 'nextauth' ? (
                                  <span className="badge bg-info">Google User</span>
                                ) : (
                                  <span className="badge bg-success">{user.role || 'Customer'}</span>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Login Method */}
                      <div className="col-md-6">
                        <div className="info-card mb-4">
                          <div className="card h-100">
                            <div className="card-body">
                              <h6 className="card-title text-muted">Login Method</h6>
                              <p className="card-text fs-5">
                                {authMethod === 'nextauth' ? (
                                  <span className="text-primary">
                                    <i className="fab fa-google me-2"></i>
                                    Google OAuth
                                  </span>
                                ) : (
                                  <span className="text-success">
                                    <i className="fas fa-envelope me-2"></i>
                                    Email & Password
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* User ID */}
                      <div className="col-md-6">
                        <div className="info-card mb-4">
                          <div className="card h-100">
                            <div className="card-body">
                              <h6 className="card-title text-muted">User ID</h6>
                              <p className="card-text fs-6 text-muted">
                                {user.id || user._id || 'Not available'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {user.lastLogin && (
                        <div className="col-md-12">
                          <div className="info-card mb-4">
                            <div className="card">
                              <div className="card-body">
                                <h6 className="card-title text-muted">Last Login</h6>
                                <p className="card-text fs-6">
                                  {new Date(user.lastLogin).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Account Status */}
                      <div className="col-12">
                        <div className="account-status mt-4">
                          <div className={`card ${authMethod === 'nextauth' ? 'border-info' : 'border-success'}`}>
                            <div className="card-body">
                              <h6 className={`card-title ${authMethod === 'nextauth' ? 'text-info' : 'text-success'}`}>
                                <i className="fas fa-check-circle me-2"></i>
                                Account Status
                              </h6>
                              <p className="card-text">
                                {authMethod === 'nextauth' 
                                  ? `Your Google account is connected and verified. You're signed in through Google OAuth.`
                                  : `Your account is active and verified. You have full access to all features.`
                                }
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Additional Info */}
                      <div className="col-12">
                        <div className="additional-info mt-4">
                          <div className="alert alert-light">
                            <h6 className="alert-heading">
                              {authMethod === 'nextauth' ? 'About Google Account Integration' : 'Need to update your information?'}
                            </h6>
                            <p className="mb-0">
                              {authMethod === 'nextauth' 
                                ? `Your profile information is synced from your Google account. To update your name or email, please make changes in your Google account settings. For additional account preferences, contact our support team.`
                                : `To update your account details, please contact our support team or use the profile settings in your dashboard.`
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          // Content for non-authenticated users or failed profile load
          <div className="row">
            <div className="col-12">
              <div className="not-authenticated-content">
                <div className="text-center py-5">
                  <div className="mb-4">
                    <i className="fas fa-user-circle fa-5x text-muted"></i>
                  </div>
                  <h4>Account Details</h4>
                  
                  {/* Show different messages based on auth status */}
                  {!isAuthenticated ? (
                    <>
                      <p className="text-muted mb-4">
                        Please log in to view your account details and manage your profile information.
                      </p>
                      <div className="d-flex justify-content-center gap-3">
                        <Link href="/auth/login" className="btn btn-primary">
                          Login to Your Account
                        </Link>
                        <Link href="/auth/register" className="btn btn-outline-primary">
                          Create New Account
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-muted mb-4">
                        You appear to be logged in, but we couldn't load your profile details.
                      </p>
                      <div className="d-flex justify-content-center gap-3">
                        <button 
                          className="btn btn-primary"
                          onClick={() => window.location.reload()}
                        >
                          Refresh Page
                        </button>
                        <button 
                          className="btn btn-outline-secondary"
                          onClick={handleLogout}
                        >
                          Logout & Try Again
                        </button>
                      </div>
                      <div className="mt-3">
                        <small className="text-muted">
                          If this problem persists, try clearing your browser cache or contact support.
                        </small>
                      </div>
                    </>
                  )}
                </div>
                
                {/* Sample account features */}
                <div className="account-features mt-5">
                  <div className="row">
                    <div className="col-12">
                      <h5 className="text-center mb-4">What you can do with your account:</h5>
                    </div>
                    <div className="col-md-4 mb-4">
                      <div className="feature-card text-center">
                        <div className="card h-100">
                          <div className="card-body">
                            <i className="fas fa-user fa-3x text-primary mb-3"></i>
                            <h6 className="card-title">Manage Profile</h6>
                            <p className="card-text">View and update your personal information, contact details, and preferences.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4 mb-4">
                      <div className="feature-card text-center">
                        <div className="card h-100">
                          <div className="card-body">
                            <i className="fas fa-shopping-bag fa-3x text-primary mb-3"></i>
                            <h6 className="card-title">Order History</h6>
                            <p className="card-text">Track your orders, view purchase history, and manage returns and exchanges.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4 mb-4">
                      <div className="feature-card text-center">
                        <div className="card h-100">
                          <div className="card-body">
                            <i className="fas fa-heart fa-3x text-primary mb-3"></i>
                            <h6 className="card-title">Wishlist</h6>
                            <p className="card-text">Save your favorite items and get notified when they go on sale.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
      
      <style jsx>{`
        .info-card .card {
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          transition: transform 0.2s;
        }
        
        .info-card .card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        }
        
        .feature-card .card {
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          transition: transform 0.2s;
        }
        
        .feature-card .card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        }
        
        .card-title {
          font-size: 0.875rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .account-status .card {
          border-width: 2px;
        }
        
        .alert-light {
          background-color: #f8f9fa;
          border-color: #dee2e6;
        }
        
        .not-authenticated-content {
          min-height: 500px;
        }
      `}</style>
    </main>
  );
}