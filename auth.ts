// Authentication utility functions
// Note: This is a demo implementation using localStorage
// In production, authentication should be handled server-side with proper security

export interface User {
  id: string
  email: string
  username: string
  displayName: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

/**
 * Get current authentication state
 */
export function getAuth(): AuthState {
  if (typeof window === 'undefined') {
    return { user: null, token: null, isAuthenticated: false }
  }

  try {
    const authStr = localStorage.getItem('artistcase-auth')
    if (!authStr) {
      return { user: null, token: null, isAuthenticated: false }
    }

    const auth = JSON.parse(authStr)
    return {
      user: auth.user || null,
      token: auth.token || null,
      isAuthenticated: !!auth.user && !!auth.token,
    }
  } catch (error) {
    // Error getting auth - will retry
    return { user: null, token: null, isAuthenticated: false }
  }
}

/**
 * Get current user
 */
export function getCurrentUser(): User | null {
  const auth = getAuth()
  return auth.user
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return getAuth().isAuthenticated
}

/**
 * Logout user
 */
export function logout(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('artistcase-auth')
    window.location.href = '/login'
  }
}

/**
 * Set authentication state
 */
export function setAuth(user: User, token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('artistcase-auth', JSON.stringify({ user, token }))
  }
}
