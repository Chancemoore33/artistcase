'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Notification, getNotifications, markNotificationAsRead, getUnreadCount, markAllAsRead } from '@/utils/notifications'

interface NotificationCenterProps {
  onNotificationClick?: (notification: Notification) => void
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ onNotificationClick }) => {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  // Load notifications from localStorage
  useEffect(() => {
    const loadNotifications = () => {
      const notifs = getNotifications()
      setNotifications(notifs)
      setUnreadCount(getUnreadCount())
    }

    loadNotifications()

    // Listen for new notifications
    const handleStorageChange = () => {
      loadNotifications()
    }

    window.addEventListener('storage', handleStorageChange)
    // Reduced polling frequency for better performance
    const interval = setInterval(loadNotifications, 2000)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  const handleMarkAsRead = (id: string) => {
    markNotificationAsRead(id)
    const notifs = getNotifications()
    setNotifications(notifs)
    setUnreadCount(getUnreadCount())
  }

  const handleMarkAllAsRead = () => {
    markAllAsRead()
    const notifs = getNotifications()
    setNotifications(notifs)
    setUnreadCount(0)
  }

  const handleNotificationClick = (notification: Notification) => {
    handleMarkAsRead(notification.id)
    
    // Navigate based on notification type
    if (notification.type === 'message' && notification.conversationId) {
      router.push(`/messages?conversation=${notification.conversationId}`)
    } else if (notification.type === 'live_join' || notification.type === 'live_start') {
      if (notification.streamId) {
        // Check if this is a joint stream invitation
        if (notification.conversationId && notification.conversationId.includes('joint-stream')) {
          router.push(`/livestream?stream=${notification.streamId}&join=true&host=${notification.username}`)
        } else {
          router.push(`/livestream?stream=${notification.streamId}`)
        }
      } else {
        router.push('/livestream')
      }
    } else if (notification.type === 'follow') {
      router.push(`/profile?user=${notification.username}`)
    } else if (notification.type === 'like' || notification.type === 'repost') {
      if (notification.videoId) {
        router.push(`/?video=${notification.videoId}`)
      } else if (notification.postId) {
        router.push(`/?post=${notification.postId}`)
      } else {
        router.push('/')
      }
    } else if (notification.type === 'playlist_add') {
      router.push('/playlist')
    } else {
      router.push('/notifications')
    }
    
    setIsOpen(false)
    onNotificationClick?.(notification)
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-white active:text-purple-300 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-xs font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full right-0 mt-2 w-80 bg-purple-900 bg-opacity-95 backdrop-blur-md rounded-lg border border-purple-700 shadow-2xl z-50 max-h-[calc(100vh-8rem)] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-purple-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white font-bold text-lg">Notifications</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    className="text-purple-300 active:text-white text-sm font-medium transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[calc(100vh-12rem)]">
              {notifications.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <svg
                    className="w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <p className="text-gray-400 text-sm">No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-purple-700">
                  {notifications.slice(0, 10).map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`p-4 active:bg-purple-800 active:bg-opacity-50  transition-colors ${
                        !notification.read ? 'bg-purple-800 bg-opacity-30' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-xl flex-shrink-0">
                          {notification.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {notification.type === 'live_start' || notification.type === 'live_join' ? (
                              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                            ) : null}
                            <span className="text-white font-semibold text-sm">
                              {notification.displayName}
                            </span>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            )}
                          </div>
                          <p className="text-gray-300 text-sm">{notification.message}</p>
                          <p className="text-gray-500 text-xs mt-1">
                            {formatTime(notification.timestamp)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {notifications.length > 10 && (
              <div className="p-4 border-t border-purple-700">
                <button
                  onClick={() => {
                    setIsOpen(false)
                    router.push('/notifications')
                  }}
                  className="w-full px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors text-sm"
                >
                  View All Notifications
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default NotificationCenter
