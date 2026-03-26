export interface Notification {
  id: string
  type: 'message' | 'follow' | 'like' | 'repost' | 'live_join' | 'playlist_add' | 'live_start' | 'mention' | 'tag' | 'story_reaction'
  username: string
  displayName: string
  avatar: string
  message: string
  timestamp: Date
  streamId?: string
  conversationId?: string
  postId?: string
  videoId?: string
  storyId?: string
  read: boolean
  emoji?: string
}

export type CreateNotificationInput = Omit<Notification, 'id' | 'timestamp' | 'read'>

export function createNotification(notification: CreateNotificationInput): Notification
export function createNotification(message: string, variant?: string): Notification
export function createNotification(
  arg1: CreateNotificationInput | string,
  _variant?: string,
): Notification {
  const notification: CreateNotificationInput =
    typeof arg1 === 'string'
      ? {
          type: 'message',
          username: 'currentuser',
          displayName: 'You',
          avatar: '👤',
          message: arg1,
        }
      : arg1

  const newNotification: Notification = {
    ...notification,
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
    read: false,
  }

  // Get existing notifications
  const existing = localStorage.getItem('artistcase-notifications')
  const notifications: Notification[] = existing ? JSON.parse(existing) : []
  
  // Add new notification
  notifications.unshift(newNotification)
  
  // Keep only last 100 notifications
  const limited = notifications.slice(0, 100)
  
  // Save to localStorage
  localStorage.setItem('artistcase-notifications', JSON.stringify(limited))
  
  // Trigger storage event for other tabs/components
  window.dispatchEvent(new Event('storage'))
  
  // Send browser push notification if permission granted
  sendPushNotification(newNotification)
  
  return newNotification
}

// Push notification functions
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false
  }

  if (Notification.permission === 'granted') {
    return true
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }

  return false
}

export const sendPushNotification = (notification: Notification) => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return
  }

  // Check if notifications are enabled
  if (Notification.permission === 'granted') {
    const icon = '/artistcase-logo.svg' // Use your app icon
    
    const notificationBody = getNotificationBody(notification)
    
    const browserNotification = new Notification(notification.displayName || notification.username, {
      body: notificationBody,
      icon: icon,
      badge: icon,
      tag: notification.id,
      requireInteraction: false,
      silent: false,
    })

    // Handle click on notification - Programmatic navigation without showing URLs
    browserNotification.onclick = () => {
      window.focus()
      browserNotification.close()
      
      // Store notification data for navigation (used by app router)
      const notificationData = {
        type: notification.type,
        videoId: notification.videoId,
        postId: notification.postId,
        storyId: notification.storyId,
        conversationId: notification.conversationId,
        streamId: notification.streamId,
        username: notification.username,
      }
      
      // Store in localStorage for app-level navigation handler
      localStorage.setItem('artistcase-pending-navigation', JSON.stringify(notificationData))
      
      // Dispatch custom event for immediate navigation (works without URL changes)
      window.dispatchEvent(new CustomEvent('notification-clicked', {
        detail: notificationData
      }))
      
      // If app is already open, navigate immediately using router
      // Otherwise navigation will happen when app loads via localStorage check
    }

    // Auto close after 5 seconds
    setTimeout(() => {
      browserNotification.close()
    }, 5000)
  }
}

const getNotificationBody = (notification: Notification): string => {
  switch (notification.type) {
    case 'message':
      return notification.message || 'sent you a message'
    case 'follow':
      return 'started following you'
    case 'like':
      return 'liked your reel'
    case 'repost':
      return 'reposted your reel'
    case 'live_join':
      return 'joined your live stream'
    case 'live_start':
      return 'started a live stream'
    case 'playlist_add':
      return 'added a song to their playlist'
    case 'mention':
      return notification.message || 'mentioned you'
    case 'tag':
      return notification.message || 'tagged you'
    default:
      return notification.message
  }
}

export const getNotifications = (): Notification[] => {
  const saved = localStorage.getItem('artistcase-notifications')
  if (!saved) return []
  
  try {
    return JSON.parse(saved).map((n: any) => ({
      ...n,
      timestamp: new Date(n.timestamp),
    }))
  } catch (e) {
    // Failed to load notifications - will retry
    return []
  }
}

export const markNotificationAsRead = (id: string) => {
  const notifications = getNotifications()
  const updated = notifications.map(n =>
    n.id === id ? { ...n, read: true } : n
  )
  localStorage.setItem('artistcase-notifications', JSON.stringify(updated))
  window.dispatchEvent(new Event('storage'))
}

export const markAllAsRead = () => {
  const notifications = getNotifications()
  const updated = notifications.map(n => ({ ...n, read: true }))
  localStorage.setItem('artistcase-notifications', JSON.stringify(updated))
  window.dispatchEvent(new Event('storage'))
}

export const getUnreadCount = (): number => {
  return getNotifications().filter(n => !n.read).length
}
