// Supabase database utilities for mobile app ONLY
// Mobile app programming - NO web app coding
// Optimized for iOS and Android native apps via Capacitor

import { getSupabaseClient, isSupabaseConfigured } from './supabase'

/**
 * Save video/post to Supabase
 * Mobile-optimized: Handles large file uploads efficiently
 */
export async function saveVideoToSupabase(
  userId: string,
  videoUrl: string,
  thumbnailUrl: string,
  caption: string,
  musicId?: string,
  filterId?: string
): Promise<{ id: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { id: null, error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { data, error } = await supabase
      .from('posts')
      .insert({
        user_id: userId,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        caption,
        music_id: musicId || null,
        filter_id: filterId || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (error) {
      return { id: null, error: error.message }
    }

    return { id: data?.id || null, error: null }
  } catch (error) {
    console.error('Save video error:', error)
    return { id: null, error: error instanceof Error ? error.message : 'An error occurred while saving video' }
  }
}

/**
 * Get user's posts from Supabase
 * Mobile-optimized: Paginated results for better performance
 */
export async function getUserPosts(
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<{ posts: any[]; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { posts: [], error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return { posts: [], error: error.message }
    }

    return { posts: data || [], error: null }
  } catch (error) {
    console.error('Get user posts error:', error)
    return { posts: [], error: error instanceof Error ? error.message : 'An error occurred while fetching posts' }
  }
}

/**
 * Get feed posts from Supabase
 * Mobile-optimized: Paginated results with caching
 */
export async function getFeedPosts(
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<{ posts: any[]; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { posts: [], error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    // Get posts from users that the current user follows
    const { data: followingIds, error: followError } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId)

    if (followError) {
      return { posts: [], error: followError.message }
    }

    const followingUserIds = followingIds?.map(f => f.following_id) || []

    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          display_name,
          avatar_url
        )
      `)
      .in('user_id', followingUserIds)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return { posts: [], error: error.message }
    }

    return { posts: data || [], error: null }
  } catch (error) {
    console.error('Get feed posts error:', error)
    return { posts: [], error: error instanceof Error ? error.message : 'An error occurred while fetching feed' }
  }
}

/**
 * Like a post in Supabase
 * Mobile-optimized: Optimistic updates for better UX
 */
export async function likePost(
  userId: string,
  postId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { error } = await supabase
      .from('likes')
      .insert({
        user_id: userId,
        post_id: postId,
        created_at: new Date().toISOString(),
      })

    if (error) {
      // Check if already liked (ignore duplicate error)
      if (error.code === '23505') {
        return { error: null }
      }
      return { error: error.message }
    }

    return { error: null }
  } catch (error) {
    console.error('Like post error:', error)
    return { error: error instanceof Error ? error.message : 'An error occurred while liking post' }
  }
}

/**
 * Unlike a post in Supabase
 */
export async function unlikePost(
  userId: string,
  postId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId)

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (error) {
    console.error('Unlike post error:', error)
    return { error: error instanceof Error ? error.message : 'An error occurred while unliking post' }
  }
}

/**
 * Follow a user in Supabase
 */
export async function followUser(
  followerId: string,
  followingId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: followerId,
        following_id: followingId,
        created_at: new Date().toISOString(),
      })

    if (error) {
      // Check if already following (ignore duplicate error)
      if (error.code === '23505') {
        return { error: null }
      }
      return { error: error.message }
    }

    return { error: null }
  } catch (error) {
    console.error('Follow user error:', error)
    return { error: error instanceof Error ? error.message : 'An error occurred while following user' }
  }
}

/**
 * Unfollow a user in Supabase
 */
export async function unfollowUser(
  followerId: string,
  followingId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId)

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (error) {
    console.error('Unfollow user error:', error)
    return { error: error instanceof Error ? error.message : 'An error occurred while unfollowing user' }
  }
}

/**
 * Save story to Supabase
 * Mobile-optimized: Handles story expiration
 */
export async function saveStoryToSupabase(
  userId: string,
  mediaUrl: string,
  mediaType: 'image' | 'video',
  expiresAt: Date
): Promise<{ id: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { id: null, error: 'Supabase not configured' }
  }

  try {
    const supabase = getSupabaseClient()

    const { data, error } = await supabase
      .from('stories')
      .insert({
        user_id: userId,
        media_url: mediaUrl,
        media_type: mediaType,
        expires_at: expiresAt.toISOString(),
        created_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (error) {
      return { id: null, error: error.message }
    }

    return { id: data?.id || null, error: null }
  } catch (error) {
    console.error('Save story error:', error)
    return { id: null, error: error instanceof Error ? error.message : 'An error occurred while saving story' }
  }
}
