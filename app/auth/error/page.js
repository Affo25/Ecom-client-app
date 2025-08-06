'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function AuthError() {
  const searchParams = useSearchParams()
  const [error, setError] = useState('')
  const [errorDetails, setErrorDetails] = useState('')

  useEffect(() => {
    const errorParam = searchParams.get('error')
    const errorCode = searchParams.get('code')
    const errorMsg = searchParams.get('message')
    
    console.log('🚨 Auth Error Details:', {
      error: errorParam,
      code: errorCode,
      message: errorMsg,
      allParams: Object.fromEntries(searchParams.entries())
    })

    // Map NextAuth error codes to user-friendly messages
    const errorMessages = {
      'Configuration': 'There is a problem with the server configuration.',
      'AccessDenied': 'Access was denied. Please try again.',
      'Verification': 'The verification token has expired or has already been used.',
      'Default': 'An unexpected error occurred during authentication.',
      'Signin': 'Error occurred during sign in.',
      'OAuthSignin': 'Error in constructing an authorization URL.',
      'OAuthCallback': 'Error in handling the response from an OAuth provider.',
      'OAuthCreateAccount': 'Could not create OAuth user in the database.',
      'EmailCreateAccount': 'Could not create email user in the database.',
      'Callback': 'Error in the OAuth callback handler route.',
      'OAuthAccountNotLinked': 'Email on the account is already linked, but not with this OAuth account.',
      'EmailSignin': 'Sending the e-mail with the verification token failed.',
      'CredentialsSignin': 'The authorize callback returned null in the Credentials provider.',
      'SessionRequired': 'The content of this page requires you to be signed in at all times.',
    }

    const displayError = errorMessages[errorParam] || errorMessages['Default']
    setError(displayError)
    setErrorDetails(`Error: ${errorParam || 'Unknown'} | Code: ${errorCode || 'N/A'} | Message: ${errorMsg || 'N/A'}`)
  }, [searchParams])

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
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: 'white'
                }}>
                  <div className="mb-3">
                    <i className="fa fa-exclamation-triangle" style={{ fontSize: '48px' }}></i>
                  </div>
                  <h2 className="mb-0 fw-bold text-white">Authentication Error</h2>
                  <p className="mb-0 mt-2 opacity-75">Something went wrong</p>
                </div>
                
                {/* Error Details Section */}
                <div className="p-4">
                  <div className="alert alert-danger" role="alert">
                    <h5 className="alert-heading mb-3">
                      <i className="fa fa-times-circle me-2"></i>
                      Login Failed
                    </h5>
                    <p className="mb-3">{error}</p>
                    
                    {/* Technical Details (for debugging) */}
                    <details className="mt-3">
                      <summary className="text-muted" style={{ cursor: 'pointer', fontSize: '14px' }}>
                        Technical Details (for developers)
                      </summary>
                      <div className="mt-2 p-2" style={{ 
                        backgroundColor: '#f8f9fa', 
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontFamily: 'monospace',
                        color: '#666'
                      }}>
                        {errorDetails}
                      </div>
                    </details>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-grid gap-2">
                    <Link 
                      href="/auth/login"
                      className="btn btn-primary btn-lg"
                      style={{
                        backgroundColor: '#3b82f6',
                        border: 'none',
                        borderRadius: '8px'
                      }}
                    >
                      <i className="fa fa-arrow-left me-2"></i>
                      Try Again
                    </Link>
                    
                    <Link 
                      href="/"
                      className="btn btn-outline-secondary"
                      style={{
                        borderRadius: '8px'
                      }}
                    >
                      <i className="fa fa-home me-2"></i>
                      Go Home
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}