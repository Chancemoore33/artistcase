/**
 * Utility functions for managing user follows
 */

const FOLLOWING_STORAGE_KEY = 'artistcase-following'

export interface FollowedUser {
  username: string
  followedAt: number
}

/**
 * Get list of followed usernames
 */
export function getFollowedUsers(): string[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(FOLLOWING_STORAGE_KEY)
    if (!stored) return []
    
    const followed: FollowedUser[] = JSON.parse(stored)
    return followed.map((user) => user.username)
  } catch (e) {
    // Failed to load followed users - will retry
    return []
  }
}

/**
 * Check if a user is followed
 */
export function isFollowing(username: string): boolean {
  const followed = getFollowedUsers()
  return followed.includes(username)
}

/**
 * Follow a user
 */
export function followUser(username: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem(FOLLOWING_STORAGE_KEY)
    const followed: FollowedUser[] = stored ? JSON.parse(stored) : []
    
    // Check if already following
    if (followed.some((user) => user.username === username)) {
      return
    }
    
    // Add to followed list
    followed.push({
      username,
      followedAt: Date.now(),
    })
    
    localStorage.setItem(FOLLOWING_STORAGE_KEY, JSON.stringify(followed))
    
    // Create notification for the followed user (only if not following yourself)
    // In real app, you'd check current user vs followed username
    if (typeof window !== 'undefined') {
      const { createNotification } = require('@/utils/notifications')
      createNotification({
        type: 'follow',
        username: 'currentuser', // In real app, get from auth
        displayName: 'You',
        avatar: '👤',
        message: 'started following you',
      })
    }
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('following-changed', { detail: { username, action: 'follow' } }))
  } catch (e) {
    // Failed to follow user - handled gracefully
  }
}

/**
 * Unfollow a user
 */
export function unfollowUser(username: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem(FOLLOWING_STORAGE_KEY)
    if (!stored) return
    
    const followed: FollowedUser[] = JSON.parse(stored)
    const updated = followed.filter((user) => user.username !== username)
    
    localStorage.setItem(FOLLOWING_STORAGE_KEY, JSON.stringify(updated))
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('following-changed', { detail: { username, action: 'unfollow' } }))
  } catch (e) {
    // Failed to unfollow user - handled gracefully
  }
}

/**
 * Toggle follow status
 */
export function toggleFollow(username: string): boolean {
  if (isFollowing(username)) {
    unfollowUser(username)
    return false
  } else {
    followUser(username)
    return true
  }
}
