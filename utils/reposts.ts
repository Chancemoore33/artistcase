/**
 * Utility functions for managing reposts
 */

const REPOSTS_STORAGE_KEY = 'artistcase-reposts'

export interface RepostedVideo {
  videoId: string
  repostedAt: number
  originalUsername: string
  repostedBy: string // Username of the person who reposted
  contentType?: 'reel' | 'livestream' // Type of content being reposted
}

/**
 * Get list of reposted video IDs
 */
export function getRepostedVideos(): string[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(REPOSTS_STORAGE_KEY)
    if (!stored) return []
    
    const reposts: RepostedVideo[] = JSON.parse(stored)
    return reposts.map((repost) => repost.videoId)
  } catch (e) {
    // Failed to load reposted videos - will retry
    return []
  }
}

/**
 * Get all repost data
 */
export function getReposts(): RepostedVideo[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(REPOSTS_STORAGE_KEY)
    if (!stored) return []
    
    return JSON.parse(stored)
  } catch (e) {
    // Failed to load reposts - will retry
    return []
  }
}

/**
 * Check if a video is reposted
 */
export function isReposted(videoId: string): boolean {
  const reposted = getRepostedVideos()
  return reposted.includes(videoId)
}

/**
 * Repost a video
 */
export function repostVideo(videoId: string, originalUsername: string, repostedBy: string = 'currentuser', contentType: 'reel' | 'livestream' = 'reel'): void {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem(REPOSTS_STORAGE_KEY)
    const reposts: RepostedVideo[] = stored ? JSON.parse(stored) : []
    
    // Check if already reposted by this user
    if (reposts.some((repost) => repost.videoId === videoId && repost.repostedBy === repostedBy)) {
      return
    }
    
    // Add to reposts list
    reposts.push({
      videoId,
      repostedAt: Date.now(),
      originalUsername,
      repostedBy,
      contentType,
    })
    
    localStorage.setItem(REPOSTS_STORAGE_KEY, JSON.stringify(reposts))
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('repost-changed', { 
      detail: { videoId, action: 'repost', repostedBy } 
    }))
  } catch (e) {
    // Failed to repost video - handled gracefully
  }
}

/**
 * Remove repost (undo repost)
 */
export function unrepostVideo(videoId: string, repostedBy: string = 'currentuser'): void {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem(REPOSTS_STORAGE_KEY)
    if (!stored) return
    
    const reposts: RepostedVideo[] = JSON.parse(stored)
    const updated = reposts.filter((repost) => !(repost.videoId === videoId && repost.repostedBy === repostedBy))
    
    localStorage.setItem(REPOSTS_STORAGE_KEY, JSON.stringify(updated))
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('repost-changed', { 
      detail: { videoId, action: 'unrepost', repostedBy } 
    }))
  } catch (e) {
    // Failed to unrepost video - handled gracefully
  }
}

/**
 * Get reposts by a specific user
 */
export function getRepostsByUser(username: string): RepostedVideo[] {
  const reposts = getReposts()
  return reposts.filter(repost => repost.repostedBy === username)
}

/**
 * Get reposts for a specific video (all users who reposted it)
 */
export function getRepostsForVideo(videoId: string): RepostedVideo[] {
  const reposts = getReposts()
  return reposts.filter(repost => repost.videoId === videoId)
}

/**
 * Check if current user has reposted a video
 */
export function hasUserReposted(videoId: string, username: string = 'currentuser'): boolean {
  const reposts = getReposts()
  return reposts.some(repost => repost.videoId === videoId && repost.repostedBy === username)
}

/**
 * Toggle repost status
 */
export function toggleRepost(videoId: string, originalUsername: string, repostedBy: string = 'currentuser', contentType: 'reel' | 'livestream' = 'reel'): boolean {
  if (hasUserReposted(videoId, repostedBy)) {
    unrepostVideo(videoId, repostedBy)
    return false
  } else {
    repostVideo(videoId, originalUsername, repostedBy, contentType)
    return true
  }
}
