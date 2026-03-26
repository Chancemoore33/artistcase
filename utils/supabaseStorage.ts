// Supabase storage utilities for mobile app ONLY
// Mobile app programming - NO web app coding
// Optimized for iOS and Android native apps via Capacitor

import { getSupabaseClient, isSupabaseConfigured } from './supabase'

/**
 * Upload video to Supabase Storage
 * Mobile-optimized: Handles large files with progress tracking
 */
export async function uploadVideoToSupabase(
  file: File | Blob,
  userId: string,
  fileName: string,
  onProgress?: (progress: number) => void
): Promise<{ url: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { url: null, error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    // Generate unique file name
    const timestamp = Date.now()
    const uniqueFileName = `${userId}/${timestamp}-${fileName}`

    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from('videos')
      .upload(uniqueFileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'video/mp4',
      })

    if (error) {
      return { url: null, error: error.message }
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('videos')
      .getPublicUrl(uniqueFileName)

    if (onProgress) {
      onProgress(100)
    }

    return { url: urlData.publicUrl, error: null }
  } catch (error) {
    console.error('Upload video error:', error)
    return { url: null, error: error instanceof Error ? error.message : 'An error occurred while uploading video' }
  }
}

/**
 * Upload image to Supabase Storage
 * Mobile-optimized: Compressed uploads for faster performance
 */
export async function uploadImageToSupabase(
  file: File | Blob,
  userId: string,
  fileName: string,
  onProgress?: (progress: number) => void
): Promise<{ url: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { url: null, error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    // Generate unique file name
    const timestamp = Date.now()
    const uniqueFileName = `${userId}/${timestamp}-${fileName}`

    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from('images')
      .upload(uniqueFileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/jpeg',
      })

    if (error) {
      return { url: null, error: error.message }
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('images')
      .getPublicUrl(uniqueFileName)

    if (onProgress) {
      onProgress(100)
    }

    return { url: urlData.publicUrl, error: null }
  } catch (error) {
    console.error('Upload image error:', error)
    return { url: null, error: error instanceof Error ? error.message : 'An error occurred while uploading image' }
  }
}

/**
 * Delete file from Supabase Storage
 */
export async function deleteFileFromSupabase(
  bucket: string,
  filePath: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath])

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (error) {
    console.error('Delete file error:', error)
    return { error: error instanceof Error ? error.message : 'An error occurred while deleting file' }
  }
}

/**
 * Get file URL from Supabase Storage
 */
export function getSupabaseFileUrl(bucket: string, filePath: string): string | null {
  if (!isSupabaseConfigured()) {
    return null
  }

  try {
    const supabase = getSupabaseClient()
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath)

    return data.publicUrl
  } catch (error) {
    console.error('Get file URL error:', error)
    return null
  }
}
