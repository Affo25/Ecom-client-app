'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { fetchAPI } from '../../utils/api'
import { API_ENDPOINTS } from '../../config/api'

export default function OrderConfirmation({ orderId }) {
  const searchParams = useSearchParams()
  const orderNumber = searchParams?.get('orderNumber')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails()
    }
  }, [orderId])

  const fetchOrderDetails = async () => {
    try {
      setLoading(true)
      const { data, error } = await fetchAPI(`${API_ENDPOINTS.orders}/${orderId}`)
      
      if (error) {
        throw new Error(error)
      }
      
      if (data && data.success) {
        setOrder(data.data)
      } else {
        throw new Error(data?.message || 'Failed to fetch order details')
      }
    } catch (err) {
      console.error('Error fetching order:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="pt-90">
        <div className="mb-4 pb-4" />
        <section className="shop-checkout container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading order details...</p>
          </div>
        </section>
      </main>
    )
  }

  if (error) {
    return (
      <main className="pt-90">
        <div className="mb-4 pb-4" />
        <section className="shop-checkout container">
          <div className="text-center py-5">
            <div className="alert alert-danger">
              <h4>Error Loading Order</h4>
              <p>{error}</p>
              <Link href="/" className="btn btn-primary mt-3">
                Continue Shopping
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="pt-90">
      <div className="mb-4 pb-4" />
      <section className="shop-checkout container">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="order-confirmation-wrapper">
              {/* Success Header */}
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
                <h1 className="text-success mb-3">Order Confirmed!</h1>
                <p className="lead">Thank you for your order. We'll send you shipping confirmation when your order ships.</p>
                {orderNumber && (
                  <div className="alert alert-info mt-3">
                    <strong>Order Number:</strong> {orderNumber}
                  </div>
                )}
              </div>

              {/* Order Details */}
              {order && (
                <>
                  {/* Customer Information */}
                  <div className="card mb-4">
                    <div className="card-header">
                      <h5 className="mb-0">Customer Information</h5>
                    </div>
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-6">
                          <p><strong>Name:</strong> {order.customer.name}</p>
                          <p><strong>Email:</strong> {order.customer.email}</p>
                          <p><strong>Phone:</strong> {order.customer.phone}</p>
                        </div>
                        <div className="col-md-6">
                          <p><strong>Payment Method:</strong> {order.paymentMethod?.toUpperCase()}</p>
                          <p><strong>Status:</strong> 
                            <span className={`badge ms-2 ${
                              order.status === 'Pending' ? 'bg-warning' :
                              order.status === 'Dispatched' ? 'bg-primary' :
                              order.status === 'Delivered' ? 'bg-success' :
                              'bg-secondary'
                            }`}>
                              {order.status}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="card mb-4">
                    <div className="card-header">
                      <h5 className="mb-0">Shipping Address</h5>
                    </div>
                    <div className="card-body">
                      <p>{order.shippingAddress.street}</p>
                      <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                      <p>{order.shippingAddress.country}</p>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="card mb-4">
                    <div className="card-header">
                      <h5 className="mb-0">Order Items ({order.items.length} items)</h5>
                    </div>
                    <div className="card-body">
                      <div className="table-responsive">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Price</th>
                              <th>Quantity</th>
                              <th>Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order.items.map((item, index) => (
                              <tr key={index}>
                                <td>
                                  <div>
                                    <strong>{item.productName}</strong>
                                    {item.selectedSize && (
                                      <div className="text-muted small">Size: {item.selectedSize}</div>
                                    )}
                                    {item.selectedColor && (
                                      <div className="text-muted small">Color: {item.selectedColor}</div>
                                    )}
                                  </div>
                                </td>
                                <td>${item.price.toFixed(2)}</td>
                                <td>{item.quantity}</td>
                                <td>${(item.price * item.quantity).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="card mb-4">
                    <div className="card-header">
                      <h5 className="mb-0">Order Summary</h5>
                    </div>
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-6 ms-auto">
                          <table className="table table-borderless">
                            <tbody>
                              <tr>
                                <td>Subtotal:</td>
                                <td className="text-end">${order.subtotal.toFixed(2)}</td>
                              </tr>
                              <tr>
                                <td>Shipping:</td>
                                <td className="text-end">
                                  {order.shippingCost === 0 ? 'Free' : `$${order.shippingCost.toFixed(2)}`}
                                </td>
                              </tr>
                              <tr>
                                <td>Tax:</td>
                                <td className="text-end">${order.tax.toFixed(2)}</td>
                              </tr>
                              <tr className="fw-bold border-top">
                                <td>Total:</td>
                                <td className="text-end">${order.totalAmount.toFixed(2)}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Next Steps */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="mb-0">What's Next?</h5>
                </div>
                <div className="card-body">
                  <ul className="list-unstyled">
                    <li className="mb-2">
                      <i className="fas fa-envelope text-primary me-2"></i>
                      You'll receive an order confirmation email shortly
                    </li>
                    <li className="mb-2">
                      <i className="fas fa-shipping-fast text-primary me-2"></i>
                      We'll notify you when your order ships
                    </li>
                    <li className="mb-2">
                      <i className="fas fa-tracking text-primary me-2"></i>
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
                {orderId && (
                  <Link href={`/track-order?orderId=${orderId}`} className="btn btn-outline-primary">
                    Track Order
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}