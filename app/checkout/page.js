'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCart } from '../../context/CartContext'
import Image from 'next/image'
import toast from 'react-hot-toast'
import { createOrder } from '../../utils/api'
import AuthService from '../../utils/authService'
import './checkout-steps.css'

// Order data validation function
const validateOrderData = (orderData) => {
  const errors = [];

  // Validate customer data
  if (!orderData.customer?.name?.trim()) {
    errors.push('Customer name is required');
  }
  if (!orderData.customer?.email?.trim()) {
    errors.push('Customer email is required');
  }
  if (!orderData.customer?.phone?.trim()) {
    errors.push('Customer phone is required');
  }

  // Validate shipping address
  if (!orderData.shippingAddress?.street?.trim()) {
    errors.push('Shipping address is required');
  }
  if (!orderData.shippingAddress?.city?.trim()) {
    errors.push('City is required');
  }
  if (!orderData.shippingAddress?.state?.trim()) {
    errors.push('State is required');
  }
  if (!orderData.shippingAddress?.zipCode?.trim()) {
    errors.push('ZIP code is required');
  }

  // Validate items
  if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
    errors.push('Order items are required');
  } else {
    orderData.items.forEach((item, index) => {
      if (!item.product) {
        errors.push(`Item ${index + 1}: Product ID is required`);
      }
      if (!item.productName) {
        errors.push(`Item ${index + 1}: Product name is required`);
      }
      if (!item.price || item.price <= 0) {
        errors.push(`Item ${index + 1}: Valid price is required`);
      }
      if (!item.quantity || item.quantity <= 0) {
        errors.push(`Item ${index + 1}: Valid quantity is required`);
      }
    });
  }

  // Validate totals
  if (!orderData.totalAmount || orderData.totalAmount <= 0) {
    errors.push('Total amount must be greater than 0');
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
};

export default function CheckoutPage() {
  const { cart, removeFromCart, updateQuantity, getOrderSummary, clearCart } = useCart()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(1) // 1: Shopping Bag, 2: Checkout, 3: Confirmation
  const [orderDetails, setOrderDetails] = useState(null)

  // Debug: Track currentStep changes
  useEffect(() => {
    console.log('🔄 Checkout: Current step changed to:', currentStep);
    console.log('🔄 Checkout: Order details present:', !!orderDetails);
  }, [currentStep, orderDetails]);
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [userProfile, setUserProfile] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    zip: '',
    state: '',
    city: '',
    address: '',
    locality: '',
    landmark: '',
    paymentMethod: 'cod'
  })

  // Check authentication status on component mount and when returning from login
  useEffect(() => {
    const checkAuthentication = async () => {
      console.log('🔍 Checkout: Checking authentication status...')
      console.log('🔍 Checkout: Current URL:', window.location.href)
      setIsCheckingAuth(true)
      
      // Small delay to ensure localStorage is ready after redirect
      await new Promise(resolve => setTimeout(resolve, 100))
      
      try {
        const token = localStorage.getItem('authToken')
        console.log('🔍 Checkout: Token in localStorage:', token ? 'EXISTS' : 'NOT FOUND')
        
        const authStatus = AuthService.isAuthenticated()
        console.log('🔍 Checkout: Auth status:', authStatus)
        
        if (authStatus) {
          // Get user profile to pre-fill form
          console.log('📡 Checkout: Fetching user profile...')
          const profile = await AuthService.getProfile()
          console.log('👤 Checkout: Profile result:', profile)
          
          if (profile.success) {
            setIsAuthenticated(true)
            setUserProfile(profile.data)
            console.log('✅ Checkout: User authenticated successfully')
            
            // Pre-fill form with user data
            const userData = profile.data.user || profile.data
            setFormData(prev => ({
              ...prev,
              name: userData.username || userData.name || '',
              email: userData.email || '',
              // Keep other fields empty for user to fill
            }))
          } else {
            // Token might be expired, try without profile for now
            console.warn('⚠️ Checkout: Profile fetch failed, but token exists. Allowing checkout...')
            setIsAuthenticated(true) // Allow checkout even if profile fails
            setUserProfile(null)
          }
        } else {
          console.log('❌ Checkout: Not authenticated')
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.error('💥 Checkout: Authentication check failed:', error)
        setIsAuthenticated(false)
      } finally {
        setIsCheckingAuth(false)
      }
    }

    // Initial check
    checkAuthentication()

    // Re-check authentication when page becomes visible (after returning from login)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('👁️ Checkout: Page became visible, re-checking auth...')
        checkAuthentication()
      }
    }

    // Re-check authentication when window gains focus (after returning from login)
    const handleWindowFocus = () => {
      console.log('🎯 Checkout: Window gained focus, re-checking auth...')
      checkAuthentication()
    }

    // Listen for storage changes (when token is saved from another tab/window)
    const handleStorageChange = (e) => {
      if (e.key === 'authToken') {
        console.log('💾 Checkout: AuthToken storage changed, re-checking auth...')
        checkAuthentication()
      }
    }

    // Listen for popstate events (browser back/forward)
    const handlePopState = () => {
      console.log('🔄 Checkout: Popstate event, re-checking auth...')
      checkAuthentication()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleWindowFocus)
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('popstate', handlePopState)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleWindowFocus)
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const handleAuthRequired = () => {
    console.log('🚫 Checkout: Auth required, redirecting to login...')
    console.log('🛒 Checkout: Saving cart to localStorage:', cart)
    
    toast.error('Please login to continue with checkout', {
      style: {
        border: '1px solid #ef4444',
        padding: '16px',
        color: '#dc2626',
        backgroundColor: '#fef2f2',
      },
    })
    
    // Store current cart in localStorage to restore after login
    localStorage.setItem('pendingCheckoutCart', JSON.stringify(cart))
    
    // Redirect to login with return URL
    const loginUrl = '/auth/login?returnUrl=/checkout'
    console.log('🔄 Checkout: Redirecting to:', loginUrl)
    router.push(loginUrl)
  }

  const orderSummary = getOrderSummary()

  const handleRemoveItem = (item) => {
    console.log('Removing item:', JSON.stringify(item, null, 2))
    removeFromCart(item.key)
    toast.success(`🗑️ ${String(item.name || 'Item')} removed from cart`, {
      style: {
        border: '1px solid #f59e0b',
        padding: '16px',
        color: '#d97706',
        backgroundColor: '#fffbeb',
      },
    })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Check authentication first
    if (!isAuthenticated) {
      handleAuthRequired()
      return
    }
    
  
    
    // Basic form validatio
    if (!formData.name || !formData.email || !formData.phone || !formData.zip 
      || !formData.state || !formData.city || !formData.address || 
      !formData.locality || !formData.landmark) {
      toast.error('Please fill in all required fields', {
        style: {
          border: '1px solid #ef4444',
          padding: '16px',
          color: '#dc2626',
          backgroundColor: '#fef2f2',
        },
      })
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address', {
        style: {
          border: '1px solid #ef4444',
          padding: '16px',
          color: '#dc2626',
          backgroundColor: '#fef2f2',
        },
      })
      return
    }

    if (cart.items.length === 0) {
      toast.error('Your cart is empty', {
        style: {
          border: '1px solid #ef4444',
          padding: '16px',
          color: '#dc2626',
          backgroundColor: '#fef2f2',
        },
      })
      return
    }
    
    // Additional validation
    console.log('🛒 Cart validation:', {
      itemsCount: cart.items.length,
      items: cart.items,
      totalAmount: cart.totalAmount,
      orderSummary: orderSummary
    });
    
    if (!orderSummary || !orderSummary.total || orderSummary.total <= 0) {
      toast.error('Invalid order total', {
        style: {
          border: '1px solid #ef4444',
          padding: '16px',
          color: '#dc2626',
          backgroundColor: '#fef2f2',
        },
      })
      return
    }
    
    setIsSubmitting(true)
    console.log('🛒 Form data:', formData);
    console.log('🛒 Cart items:', cart.items);
    console.log('🛒 Order summary:', orderSummary);
    
    try {
      // Prepare order data according to the Order model structure
      const orderData = {
        customer: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        },
        shippingAddress: {
          street: `${formData.address}, ${formData.locality}${formData.landmark ? ', ' + formData.landmark : ''}`.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          zipCode: formData.zip.trim(),
          country: 'United States', // Default as per model
        },
        items: cart.items.map(item => {
          // Handle product ID - try multiple possible fields
          let productId = item.id || item._id || item.productId;
          
          // Validate product ID format (should be a valid MongoDB ObjectId)
          const objectIdRegex = /^[0-9a-fA-F]{24}$/;
          if (!productId || !objectIdRegex.test(productId)) {
            console.warn('🛒 Invalid product ID for item:', item);
            // Generate a valid ObjectId format for testing
            productId = '507f1f77bcf86cd799439011';
          }
          
          return {
            product: productId,
            productName: item.name || item.title || 'Unknown Product',
            price: parseFloat(item.price) || 0,
            selectedSize: item.selectedSize || '',
            selectedColor: item.selectedColor || '',
            quantity: parseInt(item.quantity) || 1,
          };
        }),
        subtotal: parseFloat(orderSummary.subtotal) || 0,
        shippingCost: parseFloat(orderSummary.shipping) || 0,
        tax: parseFloat(orderSummary.tax) || 0,
        totalAmount: parseFloat(orderSummary.total) || 0,
        paymentMethod: formData.paymentMethod || 'cod',
        orderNotes: '', // Can be added later if needed
      }

      console.log('🛒 Checkout: Raw cart data:', cart.items);
      console.log('🛒 Checkout: Prepared order data:', JSON.stringify(orderData, null, 2));
      console.log('🛒 Checkout: Order data keys:', Object.keys(orderData));
      console.log('🛒 Checkout: Customer data:', orderData.customer);
      console.log('🛒 Checkout: Shipping data:', orderData.shippingAddress);
      console.log('🛒 Checkout: Items count:', orderData.items.length);
      console.log('🛒 Checkout: Total amount:', orderData.totalAmount);
      
      // Validate order data before sending
      const validation = validateOrderData(orderData);
      if (!validation.isValid) {
        console.error('🛒 Checkout: Order validation failed:', validation.errors);
        toast.error(`Order validation failed: ${validation.errors.join(', ')}`, {
          style: {
            border: '1px solid #ef4444',
            padding: '16px',
            color: '#dc2626',
            backgroundColor: '#fef2f2',
          },
        });
        return;
      }
      
      // Call the API to create the order (now includes authentication)
      console.log('🛒 Checkout: Calling createOrder API...');
      
      // Test: Log the exact data being sent
      console.log('🛒 Checkout: Data being sent to API:', {
        customer: orderData.customer,
        shippingAddress: orderData.shippingAddress,
        items: orderData.items,
        totalAmount: orderData.totalAmount,
        dataType: typeof orderData,
        isObject: typeof orderData === 'object',
        keys: Object.keys(orderData)
      });
      
      const result = await createOrder(orderData)
      console.log('🛒 Checkout: Order API result:', result);
      
      // If the first attempt fails, try with a minimal test order
      if (result.error && result.error.includes('validation failed')) {
        console.log('🛒 Checkout: First attempt failed, trying with minimal test data...');
        
        const testOrderData = {
          customer: {
            name: 'Test Customer',
            email: 'test@example.com',
            phone: '1234567890'
          },
          shippingAddress: {
            street: '123 Test Street',
            city: 'Test City',
            state: 'Test State',
            zipCode: '12345',
            country: 'United States'
          },
          items: [{
            product: '507f1f77bcf86cd799439011',
            productName: 'Test Product',
            price: 10.00,
            quantity: 1
          }],
          subtotal: 10.00,
          shippingCost: 0,
          tax: 0,
          totalAmount: 10.00,
          paymentMethod: 'cod'
        };
        
        console.log('🛒 Checkout: Testing with minimal data:', testOrderData);
        const testResult = await createOrder(testOrderData);
        console.log('🛒 Checkout: Test order result:', testResult);
      }
      
      // Handle authentication requirement
      if (result.requiresAuth) {
        console.log('🛒 Checkout: Authentication required, redirecting to login');
        handleAuthRequired()
        return
      }
      
      // Handle API errors
      if (result.error) {
        console.log('🛒 Checkout: Order API error:', result.error);
        console.log('🛒 Checkout: Full API result:', result);
        
        // Check if it's an authentication error
        if (result.error.includes('token') || result.error.includes('login') || result.error.includes('auth')) {
          console.log('🛒 Checkout: Authentication error detected');
          handleAuthRequired()
          return
        }
        
        // Check if it's a validation error with detailed errors
        if (result.status === 400 && result.data?.errors) {
          const errorMessage = `Validation failed: ${result.data.errors.join(', ')}`;
          console.log('🛒 Checkout: Validation errors:', result.data.errors);
          throw new Error(errorMessage);
        }
        
        // Check if it's a network or server error
        if (result.status >= 500) {
          throw new Error('Server error. Please try again later.');
        }
        
        // Check if it's a database connection error
        if (result.error.includes('database') || result.error.includes('connection')) {
          throw new Error('Database connection error. Please try again.');
        }
        
        throw new Error(result.error || 'Failed to create order')
      }
      
      // Handle successful response
      if (result.data && result.data.success) {
        console.log('🛒 Checkout: Order created successfully');
        console.log('🛒 Checkout: Order details:', result.data.data);
        
        // Store order details and move to confirmation step
        const orderData = result.data.data;
        console.log('🛒 Checkout: Setting order details:', orderData);
        setOrderDetails(orderData);
        
        console.log('🛒 Checkout: Activating confirmation step (currentStep = 3)');
        setCurrentStep(3);
        
        // Scroll to top to ensure user sees confirmation
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Clear the cart after successful order
        clearCart()
        
        // Clear any pending checkout cart
        localStorage.removeItem('pendingCheckoutCart')
        
        toast.success('🎉 Order placed successfully! Redirecting to confirmation...', {
          duration: 4000,
          style: {
            border: '1px solid #4ade80',
            padding: '16px',
            color: '#047857',
            backgroundColor: '#f0fdf4',
          },
          iconTheme: {
            primary: '#4ade80',
            secondary: '#FFFAEE',
          },
        });
        
        // Double-check that confirmation step is activated
        setTimeout(() => {
          console.log('🛒 Checkout: Current step after timeout:', currentStep);
          if (currentStep !== 3) {
            console.log('🛒 Checkout: Force setting confirmation step again');
            setCurrentStep(3);
          }
        }, 100);
        
      } else {
        console.log('🛒 Checkout: Unexpected response format:', result);
        console.log('🛒 Checkout: Result data:', result.data);
        console.log('🛒 Checkout: Result success:', result.data?.success);
        throw new Error(result.data?.message || result.message || 'Failed to create order')
      }
      
    } catch (error) {
      console.error('Order submission error:', error)
      toast.error(`Failed to place order: ${error.message}`, {
        style: {
          border: '1px solid #ef4444',
          padding: '16px',
          color: '#dc2626',
          backgroundColor: '#fef2f2',
        },
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Show loading while checking authentication
  if (isCheckingAuth) {
    return (
      <main className="pt-90">
        <div className="mb-4 pb-4" />
        <section className="container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Checking authentication status...</p>
          </div>
        </section>
      </main>
    )
  }

  // Show authentication required message
  if (!isAuthenticated && !isCheckingAuth) {
    return (
      <main className="pt-90">
        <div className="mb-4 pb-4" />
        <section className="container">
          <div className="text-center py-5">
            <div className="alert alert-warning d-inline-block">
              <h4 className="alert-heading">Authentication Required</h4>
              <p>Please login to continue with your checkout process.</p>
              <hr />
              <div className="d-flex gap-3 justify-content-center">
                <Link href="/auth/login?returnUrl=/checkout" className="btn btn-primary">
                  Login
                </Link>
                <Link href="/auth/register?returnUrl=/checkout" className="btn btn-outline-primary">
                  Create Account
                </Link>
              </div>
              <div className="mt-3">
                <small className="text-muted">
                  Debug Info: Token exists: {localStorage.getItem('authToken') ? 'YES' : 'NO'}
                </small>
                <br />
                <div className="d-flex gap-2 mt-2">
                  <button 
                    className="btn btn-sm btn-secondary"
                    onClick={() => {
                      console.log('🔄 Manual auth recheck triggered');
                      window.location.reload();
                    }}
                  >
                    Refresh Page
                  </button>
                  <button 
                    className="btn btn-sm btn-info"
                    onClick={async () => {
                      console.log('🔄 Force auth recheck');
                      const token = localStorage.getItem('authToken');
                      console.log('Current token:', token);
                      if (token) {
                        setIsAuthenticated(true);
                        const profile = await AuthService.getProfile();
                        if (profile.success) {
                          setUserProfile(profile.data);
                        }
                      }
                    }}
                  >
                    Force Auth Check
                  </button>
                  <button 
                    className="btn btn-sm btn-success"
                    onClick={() => {
                      // Quick test: save a token and reload
                      localStorage.setItem('authToken', 'test-token-12345');
                      console.log('🧪 Test token saved, reloading...');
                      window.location.reload();
                    }}
                  >
                    Test with Fake Token
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <>
    <main className="pt-90">
    <div className="mb-4 pb-4" />
    <section className="shop-checkout container">
      {/* User info display */}
      {userProfile && (
        <div className="alert alert-success mb-4">
          <div className="d-flex justify-content-between align-items-center">
            <span>
              <i className="fa fa-user me-2"></i>
              Logged in as: <strong>{userProfile.user?.username || userProfile.username || userProfile.email}</strong>
            </span>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-sm btn-outline-secondary"
                onClick={() => {
                  AuthService.removeToken()
                  setIsAuthenticated(false)
                  toast.info('Logged out successfully')
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
      
      <h2 className="page-title">
        {currentStep === 1 && 'Shopping Bag'}
        {currentStep === 2 && 'Shipping and Checkout'}
        {currentStep === 3 && 'Order Confirmation'}
      </h2>
      <div className="checkout-steps">
        <span 
          className={`checkout-steps__item ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}
          onClick={() => currentStep > 1 && setCurrentStep(1)}
          style={{ cursor: currentStep > 1 ? 'pointer' : 'default' }}
        >
          <span className="checkout-steps__item-number">01</span>
          <span className="checkout-steps__item-title">
            <span>Shopping Bag</span>
            <em>Manage Your Items List</em>
          </span>
        </span>
        <span 
          className={`checkout-steps__item ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}
          onClick={() => currentStep > 2 && setCurrentStep(2)}
          style={{ cursor: currentStep > 2 ? 'pointer' : 'default' }}
        >
          <span className="checkout-steps__item-number">02</span>
          <span className="checkout-steps__item-title">
            <span>Shipping and Checkout</span>
            <em>Checkout Your Items List</em>
          </span>
        </span>
        <span className={`checkout-steps__item ${currentStep === 3 ? 'active' : ''}`}>
          <span className="checkout-steps__item-number">03</span>
          <span className="checkout-steps__item-title">
            <span>Confirmation</span>
            <em>Review And Submit Your Order</em>
          </span>
        </span>
      </div>
      
      {/* Step 1: Shopping Bag */}
      {currentStep === 1 && (
        <div className="shopping-bag-step">
          {cart.items.length === 0 ? (
            <div className="text-center py-5">
              <h3>Your cart is empty</h3>
              <p>Add some products to your cart to proceed with checkout.</p>
              <Link href="/" className="btn btn-primary">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="checkout-form">
              <div className="row">
                <div className="col-lg-8">
                  <h4 className="mb-4">Shopping Bag ({Number(cart.totalItems || 0)} items)</h4>
                  <div className="shopping-cart">
                    {cart.items && cart.items.map((item, index) => {
                      console.log(`Cart item ${index}:`, JSON.stringify(item, null, 2))
                      
                      // Ensure item is a clean object with only primitive values
                      const cleanItem = {
                        key: item?.key || `item-${index}`,
                        id: String(item?.id || ''),
                        name: String(item?.name || 'Product'),
                        price: Number(item?.price || 0),
                        image: String(item?.image || '/theme2/assets/images/default-product.png'),
                        quantity: Number(item?.quantity || 0),
                        selectedSize: String(item?.selectedSize || ''),
                        selectedColor: String(item?.selectedColor || ''),
                        stock: Number(item?.stock || 999)
                      }
                      
                      return (
                      <div key={cleanItem.key} className="shopping-cart__item mb-4 p-3 border rounded">
                        <div className="row align-items-center">
                          <div className="col-md-2">
                            <img
                              src={cleanItem.image}
                              alt={cleanItem.name}
                              className="img-fluid rounded"
                              style={{width: '80px', height: '80px', objectFit: 'cover'}}
                            />
                          </div>
                          <div className="col-md-4">
                            <h6 className="fw-medium mb-1">{cleanItem.name}</h6>
                            <div className="text-muted small">
                              {cleanItem.selectedSize && (
                                <span className="me-3">Size: {cleanItem.selectedSize}</span>
                              )}
                              {cleanItem.selectedColor && (
                                <span>Color: {cleanItem.selectedColor}</span>
                              )}
                            </div>
                            <div className="text-primary fw-medium">${cleanItem.price.toFixed(2)}</div>
                          </div>
                          <div className="col-md-3">
                            <div className="quantity-controls d-flex align-items-center">
                              <button
                                onClick={() => updateQuantity(cleanItem.key, cleanItem.quantity - 1)}
                                className="btn btn-sm btn-outline-secondary"
                                style={{width: '35px', height: '35px'}}
                              >
                                -
                              </button>
                              <span className="mx-3 fw-medium">{cleanItem.quantity}</span>
                              <button
                                onClick={() => updateQuantity(cleanItem.key, cleanItem.quantity + 1)}
                                className="btn btn-sm btn-outline-secondary"
                                style={{width: '35px', height: '35px'}}
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <div className="col-md-2">
                            <div className="text-end">
                              <div className="fw-bold mb-2">${(cleanItem.price * cleanItem.quantity).toFixed(2)}</div>
                              <button
                                onClick={() => handleRemoveItem(cleanItem)}
                                className="btn btn-sm btn-outline-danger"
                                title="Remove item"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      )
                    }) || []}
                  </div>
                  <div className="d-flex justify-content-between mt-4">
                    <Link href="/" className="btn btn-outline-primary">
                      Continue Shopping
                    </Link>
                    <button 
                      onClick={() => setCurrentStep(2)}
                      className="btn btn-primary"
                    >
                      Proceed to Checkout
                    </button>
                  </div>
                </div>
                <div className="col-lg-4">
                  <div className="checkout__totals">
                    <h5 className="mb-3">Order Summary</h5>
                    <table className="checkout-totals">
                      <tbody>
                        <tr>
                          <th>SUBTOTAL</th>
                          <td align="right">${Number(orderSummary.subtotal || 0).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <th>SHIPPING</th>
                          <td align="right">
                            {Number(orderSummary.shipping || 0) === 0 ? 'Free shipping' : `$${Number(orderSummary.shipping || 0).toFixed(2)}`}
                          </td>
                        </tr>
                        <tr>
                          <th>TAX</th>
                          <td align="right">${Number(orderSummary.tax || 0).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <th>TOTAL</th>
                          <td align="right">${Number(orderSummary.total || 0).toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Checkout Form */}
      {currentStep === 2 && cart.items.length > 0 && (
      <form
        name="checkout-form"
        onSubmit={handleSubmit}
      >
        <div className="checkout-form">
          <div className="billing-info__wrapper">
            <div className="row">
              <div className="col-6">
                <h4>SHIPPING DETAILS</h4>
              </div>
              <div className="col-6 text-end">
                <button 
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="btn btn-outline-secondary btn-sm"
                >
                  ← Back to Shopping Bag
                </button>
              </div>
            </div>
            <div className="row mt-5">
              <div className="col-md-6">
                <div className="form-floating my-3">
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="name">Full Name *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-floating my-3">
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="email">Email Address *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-floating my-3">
                  <input
                    type="text"
                    className="form-control"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="phone">Phone Number *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-floating my-3">
                  <input
                    type="text"
                    className="form-control"
                    name="zip"
                    value={formData.zip}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="zip">Pincode *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-floating mt-3 mb-3">
                  <input
                    type="text"
                    className="form-control"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="state">State *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-floating my-3">
                  <input
                    type="text"
                    className="form-control"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="city">Town / City *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-floating my-3">
                  <input
                    type="text"
                    className="form-control"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="address">House no, Building Name *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-floating my-3">
                  <input
                    type="text"
                    className="form-control"
                    name="locality"
                    value={formData.locality}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="locality">Road Name, Area, Colony *</label>
                  <span className="text-danger" />
                </div>
              </div>
              <div className="col-md-12">
                <div className="form-floating my-3">
                  <input
                    type="text"
                    className="form-control"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="landmark">Landmark *</label>
                  <span className="text-danger" />
                </div>
              </div>
            </div>
          </div>
          <div className="checkout__totals-wrapper">
            <div className="sticky-content">
              <div className="checkout__totals">
                <h3>Your Order ({cart.totalItems} items)</h3>
                <table className="checkout-cart-items">
                  <thead>
                    <tr>
                      <th>PRODUCT</th>
                      <th align="right">SUBTOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.items.map((item) => (
                      <tr key={item.key}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={item.image}
                              alt={item.name}
                              width={50}
                              height={50}
                              className="me-3"
                              style={{objectFit: 'cover'}}
                            />
                            <div>
                              <div className="fw-medium">{item.name}</div>
                              <small className="text-muted">
                                {item.selectedSize && `Size: ${item.selectedSize}`}
                                {item.selectedSize && item.selectedColor && ', '}
                                {item.selectedColor && `Color: ${item.selectedColor}`}
                              </small>
                              <div className="d-flex align-items-center mt-1">
                                <button
                                  onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                  className="btn btn-sm btn-outline-secondary"
                                  style={{width: '25px', height: '25px', padding: '0', fontSize: '12px'}}
                                >
                                  -
                                </button>
                                <span className="mx-2 text-muted">Qty: {item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                  className="btn btn-sm btn-outline-secondary"
                                  style={{width: '25px', height: '25px', padding: '0', fontSize: '12px'}}
                                >
                                  +
                                </button>
                                <button
                                  onClick={() => handleRemoveItem(item)}
                                  className="btn btn-sm btn-outline-danger ms-2"
                                  style={{fontSize: '10px', padding: '2px 6px'}}
                                  title="Remove item"
                                >
                                  ×
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td align="right">${(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <table className="checkout-totals">
                  <tbody>
                    <tr>
                      <th>SUBTOTAL</th>
                      <td align="right">${orderSummary.subtotal}</td>
                    </tr>
                    <tr>
                      <th>SHIPPING</th>
                      <td align="right">
                        {orderSummary.shipping === 0 ? 'Free shipping' : `$${orderSummary.shipping}`}
                      </td>
                    </tr>
                    <tr>
                      <th>TAX</th>
                      <td align="right">${orderSummary.tax}</td>
                    </tr>
                    <tr>
                      <th>TOTAL</th>
                      <td align="right">${orderSummary.total}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="checkout__payment-methods">
                <div className="form-check">
                  <input
                    className="form-check-input form-check-input_fill"
                    type="radio"
                    name="paymentMethod"
                    id="checkout_payment_method_1"
                    value="card"
                    checked={formData.paymentMethod === 'card'}
                    onChange={handleInputChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="checkout_payment_method_1"
                  >
                    Credit/Debit Card
                    <p className="option-detail">
                      Make your payment using credit or debit card. Your payment 
                      information is secured and encrypted.
                    </p>
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input form-check-input_fill"
                    type="radio"
                    name="paymentMethod"
                    id="checkout_payment_method_2"
                    value="cod"
                    checked={formData.paymentMethod === 'cod'}
                    onChange={handleInputChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="checkout_payment_method_2"
                  >
                    Cash on Delivery
                    <p className="option-detail">
                      Pay with cash when your order is delivered to your doorstep.
                      Available for most locations.
                    </p>
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input form-check-input_fill"
                    type="radio"
                    name="paymentMethod"
                    id="checkout_payment_method_3"
                    value="paypal"
                    checked={formData.paymentMethod === 'paypal'}
                    onChange={handleInputChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="checkout_payment_method_3"
                  >
                    PayPal
                    <p className="option-detail">
                      Pay securely using your PayPal account. You will be redirected
                      to PayPal to complete your payment.
                    </p>
                  </label>
                </div>
                <div className="policy-text">
                  Your personal data will be used to process your order, support
                  your experience throughout this website, and for other purposes
                  described in our{" "}
                  <a href="terms.html" target="_blank">
                    privacy policy
                  </a>
                  .
                </div>
              </div>
              <button 
                type="submit" 
                className="btn btn-primary btn-checkout"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
              </button>
            </div>
          </div>
        </div>
      </form>
      )}

      {/* Step 3: Order Confirmation */}
      {currentStep === 3 && (
        <div className="order-confirmation-step">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="text-center mb-5">
                <div className="success-icon mb-3">
                  <svg 
                    width="80" 
                    height="80" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-success"
                  >
                    <circle cx="12" cy="12" r="12" fill="currentColor" fillOpacity="0.1"/>
                    <path 
                      d="M9 12l2 2 4-4" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h2 className="text-success mb-3">Order Confirmed!</h2>
                <p className="lead">Thank you for your order. We'll send you shipping confirmation when your order ships.</p>
                
                {/* Debug info */}
                {process.env.NODE_ENV === 'development' && (
                  <div className="alert alert-secondary mt-3">
                    <small>
                      Debug: currentStep = {currentStep}, hasOrderDetails = {!!orderDetails}
                      {orderDetails && <div>Order ID: {orderDetails._id || orderDetails.id || 'N/A'}</div>}
                    </small>
                  </div>
                )}
                
                {orderDetails ? (
                  <>
                    {orderDetails.orderNumber && (
                      <div className="alert alert-info mt-3">
                        <strong>Order Number:</strong> {String(orderDetails.orderNumber)}
                      </div>
                    )}
                    {!orderDetails.orderNumber && orderDetails._id && (
                      <div className="alert alert-info mt-3">
                        <strong>Order ID:</strong> {String(orderDetails._id)}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="alert alert-warning mt-3">
                    <strong>Order Submitted!</strong> Your order has been received and is being processed.
                  </div>
                )}
              </div>

              {/* Order Summary Card */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="mb-0">Order Summary</h5>
                </div>
                <div className="card-body">
                  {orderDetails ? (
                    <div className="row">
                      <div className="col-md-6">
                        <h6>Customer Information</h6>
                        <p className="mb-1"><strong>Name:</strong> {orderDetails.customer?.name || 'N/A'}</p>
                        <p className="mb-1"><strong>Email:</strong> {orderDetails.customer?.email || 'N/A'}</p>
                        <p className="mb-1"><strong>Phone:</strong> {orderDetails.customer?.phone || 'N/A'}</p>
                      </div>
                      <div className="col-md-6">
                        <h6>Order Details</h6>
                        <p className="mb-1"><strong>Total Amount:</strong> ${orderDetails.totalAmount ? orderDetails.totalAmount.toFixed(2) : '0.00'}</p>
                        <p className="mb-1"><strong>Payment Method:</strong> {orderDetails.paymentMethod ? orderDetails.paymentMethod.toUpperCase() : 'COD'}</p>
                        <p className="mb-1"><strong>Status:</strong> 
                          <span className="badge bg-warning ms-2">{orderDetails.status || 'Pending'}</span>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-muted">Order details are being processed...</p>
                    </div>
                  )}
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="mb-0">What's Next?</h5>
                </div>
                <div className="card-body">
                  <ul className="list-unstyled">
                    <li className="mb-2">
                      <i className="fa fa-envelope text-primary me-2"></i>
                      You'll receive an order confirmation email shortly
                    </li>
                    <li className="mb-2">
                      <i className="fa fa-truck text-primary me-2"></i>
                      We'll notify you when your order ships
                    </li>
                    <li className="mb-2">
                      <i className="fa fa-search text-primary me-2"></i>
                      Track your order status anytime
                    </li>
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="text-center">
                <Link href="/" className="btn btn-primary me-3">
                  Continue Shopping
                </Link>
                <button 
                  onClick={() => router.push(`/order-confirmation/${String(orderDetails._id || '')}?orderNumber=${String(orderDetails.orderNumber || '')}`)}
                  className="btn btn-outline-primary"
                >
                  View Full Order Details
                </button>
              </div>
            </div>
          </div>
      )}

      {/* Empty cart message for steps 2 and 3 */}
      {(currentStep === 2 || currentStep === 3) && cart.items.length === 0 && !orderDetails && (
        <div className="text-center py-5">
          <h3>Your cart is empty</h3>
          <p>Add some products to your cart to proceed with checkout.</p>
          <Link href="/" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      )}
    </section>
  </main>
  
  </>
  )
}