// Supabase authentication utilities for mobile app ONLY
// Mobile app programming - NO web app coding
// Optimized for iOS and Android native apps via Capacitor

import { getSupabaseClient, isSupabaseConfigured } from './supabase'
import { User, AuthState, setAuth as setLocalAuth, getAuth as getLocalAuth, logout as localLogout } from './auth'

/**
 * Sign up a new user with Supabase
 * Mobile-optimized: Handles offline scenarios gracefully
 */
export async function signUpWithSupabase(
  email: string,
  password: string,
  username: string,
  displayName: string
): Promise<{ user: User | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { user: null, error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password: password,
      options: {
        data: {
          username,
          display_name: displayName,
        },
      },
    })

    if (authError) {
      return { user: null, error: authError.message }
    }

    if (!authData.user) {
      return { user: null, error: 'Failed to create user' }
    }

    // Create user profile in database
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        email: authData.user.email,
        username,
        display_name: displayName,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

    if (profileError) {
      console.error('Error creating profile:', profileError)
      // Continue even if profile creation fails (can be retried)
    }

    // Create user object
    const user: User = {
      id: authData.user.id,
      email: authData.user.email || email,
      username,
      displayName,
    }

    // Store session locally for mobile app
    if (authData.session) {
      setLocalAuth(user, authData.session.access_token)
    }

    return { user, error: null }
  } catch (error) {
    console.error('Sign up error:', error)
    return { user: null, error: error instanceof Error ? error.message : 'An error occurred during sign up' }
  }
}

/**
 * Sign in with Supabase
 * Mobile-optimized: Handles offline scenarios gracefully
 */
export async function signInWithSupabase(
  email: string,
  password: string
): Promise<{ user: User | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { user: null, error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    // Sign in with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    })

    if (authError) {
      return { user: null, error: authError.message }
    }

    if (!authData.user || !authData.session) {
      return { user: null, error: 'Failed to sign in' }
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('username, display_name')
      .eq('id', authData.user.id)
      .single()

    if (profileError) {
      console.error('Error fetching profile:', profileError)
      // Continue with basic user info if profile fetch fails
    }

    // Create user object
    const user: User = {
      id: authData.user.id,
      email: authData.user.email || email,
      username: profile?.username || authData.user.user_metadata?.username || 'user',
      displayName: profile?.display_name || authData.user.user_metadata?.display_name || 'User',
    }

    // Store session locally for mobile app
    setLocalAuth(user, authData.session.access_token)

    return { user, error: null }
  } catch (error) {
    console.error('Sign in error:', error)
    return { user: null, error: error instanceof Error ? error.message : 'An error occurred during sign in' }
  }
}

/**
 * Sign out with Supabase
 * Mobile-optimized: Clears local storage and Supabase session
 */
export async function signOutWithSupabase(): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    localLogout()
    return { error: null }
  }

  try {
    const supabase = getSupabaseClient()

    // Sign out from Supabase
    const { error } = await supabase.auth.signOut()

    // Clear local auth regardless of Supabase sign out result
    localLogout()

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (error) {
    console.error('Sign out error:', error)
    // Clear local auth even if error occurs
    localLogout()
    return { error: error instanceof Error ? error.message : 'An error occurred during sign out' }
  }
}

/**
 * Get current Supabase session
 * Mobile-optimized: Checks both Supabase and local storage
 */
export async function getSupabaseSession(): Promise<AuthState> {
  // First check local storage (faster for mobile)
  const localAuth = getLocalAuth()
  if (localAuth.isAuthenticated) {
    return localAuth
  }

  // If not in local storage, check Supabase
  if (!isSupabaseConfigured()) {
    return { user: null, token: null, isAuthenticated: false }
  }

  try {
    const supabase = getSupabaseClient()
    const { data: { session }, error } = await supabase.auth.getSession()

    if (error || !session) {
      return { user: null, token: null, isAuthenticated: false }
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('username, display_name')
      .eq('id', session.user.id)
      .single()

    const user: User = {
      id: session.user.id,
      email: session.user.email || '',
      username: profile?.username || session.user.user_metadata?.username || 'user',
      displayName: profile?.display_name || session.user.user_metadata?.display_name || 'User',
    }

    // Update local storage
    setLocalAuth(user, session.access_token)

    return {
      user,
      token: session.access_token,
      isAuthenticated: true,
    }
  } catch (error) {
    console.error('Get session error:', error)
    return { user: null, token: null, isAuthenticated: false }
  }
}

/**
 * Reset password with Supabase
 * Mobile app ONLY: Sends password reset email (mobile app handles deep link)
 */
export async function resetPasswordWithSupabase(email: string): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    // Mobile app ONLY - no web redirect URL needed
    // Mobile app will handle password reset via deep link or in-app flow
    const { error } = await supabase.auth.resetPasswordForEmail(email.toLowerCase().trim(), {
      redirectTo: 'artistcase://reset-password', // Mobile app deep link scheme
    })

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (error) {
    console.error('Reset password error:', error)
    return { error: error instanceof Error ? error.message : 'An error occurred while resetting password' }
  }
}
