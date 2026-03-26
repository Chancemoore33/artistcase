// Supabase client for mobile app ONLY
// Mobile app programming - NO web app coding
// Optimized for iOS and Android native apps via Capacitor

import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Supabase configuration for mobile app
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Create Supabase client singleton for mobile app
let supabaseClient: SupabaseClient | null = null

/**
 * Get Supabase client instance (singleton pattern for mobile optimization)
 * Mobile app ONLY - Reuses connection to reduce battery and data usage on mobile devices
 */
export function getSupabaseClient(): SupabaseClient {
  // Return existing client if available (mobile optimization)
  if (supabaseClient) {
    return supabaseClient
  }

  // Validate environment variables
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env')
    throw new Error('Supabase configuration missing')
  }

  // Create new client with mobile app ONLY settings
  // NO web app configurations - strictly for mobile native apps
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      // Mobile app ONLY auth settings
      persistSession: true, // Persist session for mobile app (iOS/Android)
      autoRefreshToken: true, // Auto-refresh tokens for seamless mobile UX
      detectSessionInUrl: false, // Disabled for mobile app - no URL session detection needed
      storage: typeof window !== 'undefined' ? window.localStorage : undefined, // Mobile webview localStorage
    },
    global: {
      headers: {
        'X-Client-Info': 'artistcase-mobile-app-only', // Mobile app identifier
      },
    },
    // Mobile app ONLY realtime settings - optimized for mobile performance
    realtime: {
      params: {
        eventsPerSecond: 10, // Limit events for mobile battery and data optimization
      },
    },
  })

  return supabaseClient
}

/**
 * Check if Supabase is configured
 */
export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseAnonKey)
}

/**
 * Reset Supabase client (useful for logout or testing)
 */
export function resetSupabaseClient(): void {
  supabaseClient = null
}

// Export types for TypeScript
export type { SupabaseClient }
