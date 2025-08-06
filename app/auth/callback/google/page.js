'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getSession } from 'next-auth/react'
import { NextAuthHelper } from '../../../../utils/nextAuthHelper'

export default function GoogleCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState('processing')
  const [message, setMessage] = useState('Processing your login...')

  useEffect(() => {
    const handleCallback = async () => {
      try {
        console.log('🔄 Google Callback: Starting callback processing...')
        
        // Get URL parameters
        const callbackUrl = searchParams.get('callbackUrl') || '/'
        const error = searchParams.get('error')
        
        if (error) {
          console.error('❌ Google Callback: Error parameter found:', error)
          setStatus('error')
          setMessage('Authentication failed. Please try again.')
          
          setTimeout(() => {
            router.push(`/auth/error?error=${error}`)
          }, 2000)
          return
        }

        // Wait a moment for NextAuth session to be established
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Check session
        const session = await getSession()
        console.log('👤 Google Callback: Session check:', session)
        
        if (session?.user) {
          setStatus('success')
          setMessage('Login successful! Redirecting...')
          
          // Sync token to localStorage for compatibility
          await NextAuthHelper.syncTokenToLocalStorage()
          
          // Redirect to callback URL
          setTimeout(() => {
            console.log('🔄 Google Callback: Redirecting to:', callbackUrl)
            window.location.replace(callbackUrl)
          }, 1500)
          
        } else {
          console.warn('⚠️ Google Callback: No session found after callback')
          setStatus('error')
          setMessage('Authentication session not found. Please try again.')
          
          setTimeout(() => {
            router.push('/auth/login')
          }, 2000)
        }
        
      } catch (error) {
        console.error('💥 Google Callback: Error processing callback:', error)
        setStatus('error')
        setMessage('An error occurred during authentication.')
        
        setTimeout(() => {
          router.push('/auth/error?error=Callback')
        }, 2000)
      }
    }

    handleCallback()
  }, [router, searchParams])

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{
      background: '#f8f9fa',
      fontFamily: 'Jost, sans-serif'
    }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-8 col-md-6 col-lg-5 col-xl-4">
            <div className="card shadow border-0" style={{
              borderRadius: '15px',
              overflow: 'hidden'
            }}>
              <div className="card-body p-0">
                {/* Header Section */}
                <div className="text-center py-4" style={{
                  background: status === 'success' 
                    ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                    : status === 'error' 
                    ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                    : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: 'white'
                }}>
                  <div className="mb-3">
                    {status === 'processing' && (
                      <div className="spinner-border text-white" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    )}
                    {status === 'success' && (
                      <i className="fa fa-check-circle" style={{ fontSize: '48px' }}></i>
                    )}
                    {status === 'error' && (
                      <i className="fa fa-exclamation-triangle" style={{ fontSize: '48px' }}></i>
                    )}
                  </div>
                  <h2 className="mb-0 fw-bold text-white">
                    {status === 'processing' && 'Processing...'}
                    {status === 'success' && 'Success!'}
                    {status === 'error' && 'Error'}
                  </h2>
                  <p className="mb-0 mt-2 opacity-75">Google Authentication</p>
                </div>
                
                {/* Message Section */}
                <div className="p-4 text-center">
                  <p className="mb-0" style={{ fontSize: '16px', color: '#6b7280' }}>
                    {message}
                  </p>
                  
                  {status === 'processing' && (
                    <div className="mt-3">
                      <div className="progress" style={{ height: '4px' }}>
                        <div 
                          className="progress-bar progress-bar-striped progress-bar-animated" 
                          role="progressbar" 
                          style={{ width: '100%' }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}