import { getSession } from 'next-auth/react'

/**
 * NextAuth Helper utilities
 */
export class NextAuthHelper {
  
  /**
   * Get current NextAuth session
   */
  static async getCurrentSession() {
    try {
      const session = await getSession()
      console.log('🔍 NextAuth Helper: Current session:', session)
      return session
    } catch (error) {
      console.error('❌ NextAuth Helper: Failed to get session:', error)
      return null
    }
  }

  /**
   * Check if user is authenticated via NextAuth
   */
  static async isAuthenticated() {
    const session = await this.getCurrentSession()
    return !!session?.user
  }

  /**
   * Get user profile from NextAuth session
   */
  static async getUserProfile() {
    const session = await this.getCurrentSession()
    return session?.user || null
  }

  /**
   * Get access token from NextAuth session
   */
  static async getAccessToken() {
    const session = await this.getCurrentSession()
    return session?.accessToken || null
  }

  /**
   * Store NextAuth token in localStorage for compatibility with existing auth system
   */
  static async syncTokenToLocalStorage() {
    try {
      const session = await this.getCurrentSession()
      if (session?.accessToken) {
        localStorage.setItem('authToken', session.accessToken)
        console.log('✅ NextAuth Helper: Token synced to localStorage')
        return true
      } else {
        localStorage.removeItem('authToken')
        console.log('🔄 NextAuth Helper: Token removed from localStorage')
        return false
      }
    } catch (error) {
      console.error('❌ NextAuth Helper: Failed to sync token:', error)
      return false
    }
  }

  /**
   * Handle successful NextAuth login
   */
  static async handleSuccessfulLogin(returnUrl = '/') {
    try {
      // Sync token to localStorage
      const tokenSynced = await this.syncTokenToLocalStorage()
      
      if (tokenSynced) {
        console.log('✅ NextAuth Helper: Login handled successfully')
        
        // Small delay to ensure token is saved
        await new Promise(resolve => setTimeout(resolve, 100))
        
        // Redirect to return URL
        window.location.replace(returnUrl)
        return true
      } else {
        console.warn('⚠️ NextAuth Helper: Login successful but no token to sync')
        return false
      }
    } catch (error) {
      console.error('❌ NextAuth Helper: Failed to handle login:', error)
      return false
    }
  }

  /**
   * Clear authentication data
   */
  static clearAuthData() {
    localStorage.removeItem('authToken')
    console.log('🔄 NextAuth Helper: Auth data cleared')
  }
}