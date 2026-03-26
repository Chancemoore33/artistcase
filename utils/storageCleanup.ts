// Storage cleanup utility for freeing up space
import { logger } from './logger'
import { createNotification } from './notifications'

/**
 * Aggressively free up storage space by clearing old/non-essential data
 * Returns true if space was freed, false otherwise
 */
export const freeUpStorageSpace = (): boolean => {
  try {
    // Clear old notifications (keep only last 20)
    const notifications = localStorage.getItem('artistcase-notifications')
    if (notifications) {
      try {
        const parsed = JSON.parse(notifications)
        if (parsed.length > 20) {
          localStorage.setItem('artistcase-notifications', JSON.stringify(parsed.slice(0, 20)))
        }
      } catch (e) {
        // If parsing fails, clear entirely
        localStorage.removeItem('artistcase-notifications')
      }
    }

    // Clear old posts (keep only last 15)
    const posts = localStorage.getItem('artistcase-user-posts')
    if (posts) {
      try {
        const parsed = JSON.parse(posts)
        if (parsed.length > 15) {
          localStorage.setItem('artistcase-user-posts', JSON.stringify(parsed.slice(0, 15)))
        }
      } catch (e) {
        localStorage.removeItem('artistcase-user-posts')
      }
    }

    // Clear old saved streams (keep only last 5)
    const savedStreams = localStorage.getItem('artistcase-saved-streams')
    if (savedStreams) {
      try {
        const parsed = JSON.parse(savedStreams)
        if (parsed.length > 5) {
          localStorage.setItem('artistcase-saved-streams', JSON.stringify(parsed.slice(0, 5)))
        }
      } catch (e) {
        localStorage.removeItem('artistcase-saved-streams')
      }
    }

    // Clear temporary navigation data
    localStorage.removeItem('artistcase-pending-navigation')

    // Clear old reset tokens (keep only last 5)
    const resetTokens = localStorage.getItem('artistcase-reset-tokens')
    if (resetTokens) {
      try {
        const parsed = JSON.parse(resetTokens)
        if (parsed.length > 5) {
          localStorage.setItem('artistcase-reset-tokens', JSON.stringify(parsed.slice(0, 5)))
        }
      } catch (e) {
        localStorage.removeItem('artistcase-reset-tokens')
      }
    }

    // Clear old playlist items if playlist is too large
    const playlist = localStorage.getItem('artistcase-playlist')
    if (playlist) {
      try {
        const parsed = JSON.parse(playlist)
        if (parsed.length > 50) {
          localStorage.setItem('artistcase-playlist', JSON.stringify(parsed.slice(0, 50)))
        }
      } catch (e) {
        // Keep playlist if parsing fails
      }
    }

    return true
  } catch (error) {
    logger.error('Failed to free up storage space:', error)
    return false
  }
}

/**
 * Try to save data with automatic retry and space freeing
 * Returns true if successful, false otherwise
 */
export const saveWithRetry = <T>(
  key: string,
  data: T,
  maxRetries: number = 3
): boolean => {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      localStorage.setItem(key, JSON.stringify(data))
      return true
    } catch (error: any) {
      if (error.name === 'QuotaExceededError' || error.code === 22 || error.code === 1014) {
        // Free up space
        const freed = freeUpStorageSpace()
        
        if (!freed && attempt === maxRetries - 1) {
          // Last attempt failed even after freeing space
          logger.error('Storage quota exceeded after freeing space:', error)
          createNotification({
            type: 'message',
            username: 'currentuser',
            displayName: 'System',
            avatar: '👤',
            message: 'Storage full. Please free up space on your device and try again.',
          })
          return false
        }
        
        // Wait a bit before retrying
        if (attempt < maxRetries - 1) {
          // Small delay before retry
          continue
        }
      } else {
        // Other error, don't retry
        logger.error('Failed to save to storage:', error)
        return false
      }
    }
  }
  
  return false
}
