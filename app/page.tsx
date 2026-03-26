'use client'

import React, { useState, useEffect, useMemo, useCallback, memo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import nextDynamic from 'next/dynamic'
import Logo from '@/components/Logo'
import VideoPlayer from '@/components/VideoPlayer'
import { throttle } from '@/utils/performance'
import useSwipeGesture from '@/utils/touchGestures'
import { getFollowedUsers } from '@/utils/following'
import { getBlockedUsers } from '@/utils/moderation'
import { getNotifications, getUnreadCount } from '@/utils/notifications'
import { toggleRepost, hasUserReposted, getReposts } from '@/utils/reposts'
import UserActionMenu from '@/components/UserActionMenu'
import ShareToStoryModal from '@/components/ShareToStoryModal'
import SplashScreen from '@/components/SplashScreen'
import StoriesBar from '@/components/StoriesBar'
import { createNotification, requestNotificationPermission } from '@/utils/notifications'
import { logger } from '@/utils/logger'

// Avoid Next.js prerender/export errors from `useSearchParams()` by forcing
// this route to render dynamically on the server.
export const dynamic = 'force-dynamic'

// Mobile App Only - No Desktop Components

// Mock data for videos
const mockVideos = [
  {
    id: '1',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    username: 'artist1',
    likes: 1234,
    comments: 56,
    shares: 12,
    swipes: 12345, // Initial view count
    music: {
      name: 'Upbeat Pop',
      artist: 'Artist 1',
    },
  },
  {
    id: '2',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    username: 'artist2',
    likes: 2345,
    comments: 78,
    shares: 23,
    swipes: 23456, // Initial view count
    music: {
      name: 'Chill Vibes',
      artist: 'Artist 2',
    },
  },
  {
    id: '3',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    username: 'artist3',
    likes: 3456,
    comments: 90,
    shares: 34,
    swipes: 34567, // Initial view count
    music: {
      name: 'Electronic Beat',
      artist: 'Artist 3',
    },
  },
]

// Mobile App Only - No Desktop Features

// Mock active livestreams
const mockLiveStreams = [
  {
    id: 'live1',
    username: 'artist1',
    title: 'Creating my latest masterpiece! 🎨',
    viewers: 1250,
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  },
  {
    id: 'live2',
    username: 'artist2',
    title: 'Live art session - come watch! ✨',
    viewers: 890,
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  },
]

// Mock stories data
const mockStories = [
  {
    username: 'artist1',
    avatar: '👤',
    isActive: true,
    hasNewStory: true,
    stories: [
      {
        id: 's1',
        username: 'artist1',
        avatar: '👤',
        media: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
        type: 'image' as const,
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        tags: ['art', 'creative', 'design'],
        mentions: ['@artist2', '@artist3'],
        music: { name: 'Upbeat Pop', artist: 'Artist 1' },
      },
      {
        id: 's2',
        username: 'artist1',
        avatar: '👤',
        media: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        type: 'video' as const,
        timestamp: new Date(Date.now() - 1000 * 60 * 20),
        tags: ['video', 'fun'],
        mentions: ['@artist4'],
      },
    ],
  },
  {
    username: 'artist2',
    avatar: '🎨',
    isActive: true,
    hasNewStory: true,
    stories: [
      {
        id: 's3',
        username: 'artist2',
        avatar: '🎨',
        media: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800',
        type: 'image' as const,
        timestamp: new Date(Date.now() - 1000 * 60 * 15),
        tags: ['painting', 'artwork'],
        mentions: ['@artist1'],
        music: { name: 'Chill Vibes', artist: 'Artist 2' },
      },
    ],
  },
  {
    username: 'artist3',
    avatar: '✨',
    isActive: false,
    hasNewStory: false,
    stories: [
      {
        id: 's4',
        username: 'artist3',
        avatar: '✨',
        media: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800',
        type: 'image' as const,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        tags: ['photography', 'nature'],
        music: { name: 'Electronic Beat', artist: 'Artist 3' },
      },
    ],
  },
  {
    username: 'artist4',
    avatar: '🎭',
    isActive: true,
    hasNewStory: true,
    stories: [
      {
        id: 's5',
        username: 'artist4',
        avatar: '🎭',
        media: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        type: 'video' as const,
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
        tags: ['animation', 'creative'],
        mentions: ['@artist1', '@artist2'],
      },
    ],
  },
  {
    username: 'artist5',
    avatar: '🖼️',
    isActive: false,
    hasNewStory: false,
    stories: [
      {
        id: 's6',
        username: 'artist5',
        avatar: '🖼️',
        media: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800',
        type: 'image' as const,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
        tags: ['digital', 'art'],
      },
    ],
  },
]

export default function Home() {
  const router = useRouter()
  // Only show splash screen on first app open.
  // Important: do NOT read localStorage during the initial render, otherwise
  // the client and server can render different trees and cause hydration errors.
  const [showSplash, setShowSplash] = useState(false)
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
  const [feedTab, setFeedTab] = useState<'forYou' | 'following'>('forYou')
  const [followedUsers, setFollowedUsers] = useState<string[]>([])
  const [blockedUsers, setBlockedUsers] = useState<string[]>([])
  const [dashboardNotifications, setDashboardNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [shareToStoryPost, setShareToStoryPost] = useState<{
    id: string
    src: string
    username: string
    thumbnail?: string
    type: 'video' | 'image'
    music?: { name: string; artist: string }
  } | null>(null)
  const [userStories, setUserStories] = useState(mockStories)
  // Track view counts (swipes) per video
  const [videoSwipes, setVideoSwipes] = useState<Record<string, number>>(() => {
    const initialSwipes: Record<string, number> = {}
    mockVideos.forEach(video => {
      initialSwipes[video.id] = video.swipes || 0
    })
    return initialSwipes
  })
  const [viewedVideos, setViewedVideos] = useState<Set<string>>(new Set())
  const [likedVideos, setLikedVideos] = useState<Set<string>>(new Set())
  const [repostedVideos, setRepostedVideos] = useState<Set<string>>(new Set())
  const [repostCounts, setRepostCounts] = useState<Record<string, number>>(() => {
    // Initialize repost counts from video data
    const initialCounts: Record<string, number> = {}
    mockVideos.forEach(video => {
      initialCounts[video.id] = video.shares || 0
    })
    return initialCounts
  })
  const [musicPlaying, setMusicPlaying] = useState<Record<string, boolean>>({})
  const musicRefs = useRef<
    Record<
      string,
      React.MutableRefObject<{ toggleMusic: () => void; isMusicPlaying: () => boolean } | null>
    >
  >({})

  // Decide whether to show the splash screen after mount (client-only).
  useEffect(() => {
    try {
      const hasSeenSplash = localStorage.getItem('artistcase-splash-shown')
      setShowSplash(!hasSeenSplash)
    } catch {
      // If storage is unavailable, fail closed (no splash) to avoid hydration issues.
      setShowSplash(false)
    }
  }, [])
  
  // Load notifications for dashboard
  useEffect(() => {
    const loadNotifications = () => {
      const notifs = getNotifications()
      // Show most recent 5 notifications on dashboard
      setDashboardNotifications(notifs.slice(0, 5))
      setUnreadCount(getUnreadCount())
    }

    loadNotifications()

    // Listen for new notifications
    const handleStorageChange = () => {
      loadNotifications()
    }

    window.addEventListener('storage', handleStorageChange)
    // Reduced to 5s for better mobile performance
    const interval = setInterval(loadNotifications, 5000)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  // Load reposted videos from localStorage (for current user)
  useEffect(() => {
    const loadReposted = () => {
      // Get all reposts and filter for current user
      const allReposts = getReposts()
      const currentUserReposts = allReposts
        .filter(repost => repost.repostedBy === 'currentuser')
        .map(repost => repost.videoId)
      setRepostedVideos(new Set(currentUserReposts))
    }
    
    loadReposted()
    
    // Listen for repost changes
    const handleRepostChange = () => {
      loadReposted()
    }
    
    window.addEventListener('repost-changed', handleRepostChange)
    
    return () => {
      window.removeEventListener('repost-changed', handleRepostChange)
    }
  }, [])
  
  // Request notification permission on mount
  useEffect(() => {
    requestNotificationPermission().catch(() => {
      // Permission denied or not available
    })
  }, [])
  
  // Load followed users
  useEffect(() => {
    const loadFollowed = () => {
      setFollowedUsers(getFollowedUsers())
    }
    
    loadFollowed()
    
    // Listen for following changes
    const handleFollowingChange = () => {
      loadFollowed()
    }
    
    window.addEventListener('following-changed', handleFollowingChange)
    // Optimized: Reduced polling interval to 10s for better mobile performance
    const interval = setInterval(loadFollowed, 10000)
    
    return () => {
      window.removeEventListener('following-changed', handleFollowingChange)
      clearInterval(interval)
    }
  }, [])
  
  // Load blocked users
  useEffect(() => {
    const loadBlocked = () => {
      setBlockedUsers(getBlockedUsers())
    }
    
    loadBlocked()
    
    // Listen for block/unblock changes
    const handleBlockChange = () => {
      loadBlocked()
    }
    
    window.addEventListener('user-blocked', handleBlockChange)
    window.addEventListener('user-unblocked', handleBlockChange)
    // Reduced polling interval from 1s to 5s for better mobile performance
    const interval = setInterval(loadBlocked, 5000)
    
    return () => {
      window.removeEventListener('user-blocked', handleBlockChange)
      window.removeEventListener('user-unblocked', handleBlockChange)
      clearInterval(interval)
    }
  }, [])
  
  // Load user's uploaded posts
  const [userUploads, setUserUploads] = useState<any[]>([])
  
  useEffect(() => {
    const loadUserUploads = () => {
      try {
        const feedKey = 'artistcase-user-posts'
        const saved = localStorage.getItem(feedKey)
        if (saved) {
          const posts = JSON.parse(saved)
          // Convert uploaded posts to video format with Artistcase logo
          const formattedPosts = posts.map((post: any) => ({
            id: post.id,
            src: post.src,
            thumbnail: post.thumbnail || post.src,
            username: post.username || 'currentuser',
            displayName: post.displayName || 'You',
            avatar: post.avatar || '👤',
            likes: post.likes || 0,
            comments: post.comments || 0,
            shares: post.shares || 0,
            swipes: post.swipes || 0,
            music: post.music || null,
            location: post.location || null,
            filter: post.filter || 'none',
            uploadedAt: post.uploadedAt || Date.now(),
            hasArtistcaseLogo: true, // All uploads have logo
            isUserUpload: true,
            caption: post.caption || null, // Load caption from upload
          }))
          setUserUploads(formattedPosts)
        }
      } catch (error) {
        logger.error('Failed to load user uploads:', error)
      }
    }
    
    loadUserUploads()
    
    // Listen for new uploads
    const handleNewUpload = () => {
      loadUserUploads()
    }
    
    window.addEventListener('new-post-uploaded', handleNewUpload)
    // Optimized: Reduced polling to 5s for better mobile performance
    const interval = setInterval(loadUserUploads, 5000)
    
    return () => {
      window.removeEventListener('new-post-uploaded', handleNewUpload)
      clearInterval(interval)
    }
  }, [])

  // Filter videos to show content from followed users, reposted content from followed users, and user's own uploads, excluding blocked users
  const filteredVideos = useMemo(() => {
    const allVideos: any[] = []
    
    // For You shows: user's uploads + followed content
    // Following shows: followed content only
    if (feedTab === 'forYou') {
      allVideos.push(...userUploads)
    }
    
    if (followedUsers.length === 0) {
      return allVideos // Return only user uploads if no users followed
    }
    
    // Get all reposts from followed users
    const reposts = getReposts()
    const repostedByFollowed = reposts.filter(repost => 
      followedUsers.includes(repost.repostedBy) && !blockedUsers.includes(repost.repostedBy)
    )
    
    // Create reposted video objects with repost info
    const repostedVideosList = repostedByFollowed.map(repost => {
      const originalVideo = mockVideos.find(v => v.id === repost.videoId)
      if (!originalVideo) return null
      
      return {
        ...originalVideo,
        repostedBy: repost.repostedBy,
        isRepost: true,
        originalUsername: repost.originalUsername,
      }
    }).filter(Boolean) as any[]
    
    // Get original videos from followed users
    const originalVideos = mockVideos.filter(
      (video) => followedUsers.includes(video.username) && !blockedUsers.includes(video.username)
    )
    
    // Combine and deduplicate (if a video is both original and reposted, prefer repost)
    const videoMap = new Map()
    
    // Add original videos first
    originalVideos.forEach(video => {
      if (!videoMap.has(video.id)) {
        videoMap.set(video.id, video)
      }
    })
    
    // Add reposted videos (may override originals if same video)
    repostedVideosList.forEach(video => {
      videoMap.set(video.id, video)
    })
    
    // Combine: user uploads first, then followed users' content
    if (feedTab === 'forYou') {
      allVideos.push(...Array.from(videoMap.values()))
    } else {
      // Following: only followed + reposts
      allVideos.push(...Array.from(videoMap.values()))
    }
    
    // Sort by uploadedAt (most recent first) or by id for user uploads
    return allVideos.sort((a, b) => {
      if (a.isUserUpload && b.isUserUpload) {
        return (b.uploadedAt || 0) - (a.uploadedAt || 0)
      }
      if (a.isUserUpload) return -1
      if (b.isUserUpload) return 1
      return 0
    })
  }, [feedTab, followedUsers, blockedUsers, userUploads])
  
  // Reset video index when filtered videos change
  useEffect(() => {
    if (filteredVideos.length > 0 && currentVideoIndex >= filteredVideos.length) {
      setCurrentVideoIndex(0)
    }
  }, [filteredVideos, currentVideoIndex])

  // Initialize music playing state for videos with music
  useEffect(() => {
    const initialMusicState: Record<string, boolean> = {}
    filteredVideos.forEach((video: any) => {
      if (video.music) {
        initialMusicState[video.id] = true // Music starts playing when video is active
      }
    })
    setMusicPlaying(prev => ({ ...prev, ...initialMusicState }))
  }, [filteredVideos])

  // Handle URL parameters to navigate to specific post/video (for push notifications)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const videoId = params.get('video')
      const postId = params.get('post')
      const storyId = params.get('story')
    
      if (videoId || postId) {
        // Find the video/post in the filtered videos
        const targetId = videoId || postId
        const index = filteredVideos.findIndex((v: any) => v.id === targetId)
        
        if (index !== -1) {
          // Scroll to the specific video
          setCurrentVideoIndex(index)
          // Clean up URL parameter after navigation
          router.replace('/', { scroll: false })
        }
      }
      
      if (storyId) {
        // Handle story navigation (if stories are clickable)
        // For now, just clean up the URL
        router.replace('/', { scroll: false })
      }
    } catch {
      // no-op
    }
  }, [filteredVideos, router])

  // Handle push notification clicks - Navigate without showing URLs (mobile app)
  useEffect(() => {
    // Check for pending navigation from notification click
    const handlePendingNavigation = () => {
      try {
        const pendingNav = localStorage.getItem('artistcase-pending-navigation')
        if (pendingNav) {
          const navData = JSON.parse(pendingNav)
          localStorage.removeItem('artistcase-pending-navigation')
          
          // Navigate based on notification type
          if (navData.type === 'message' && navData.conversationId) {
            router.push(`/messages?conversation=${navData.conversationId}`)
          } else if (navData.type === 'live_join' || navData.type === 'live_start') {
            if (navData.streamId) {
              router.push(`/livestream?stream=${navData.streamId}`)
            } else {
              router.push('/livestream')
            }
          } else if (navData.type === 'follow') {
            router.push(`/profile?user=${navData.username}`)
          } else if (navData.type === 'like' || navData.type === 'repost' || navData.type === 'comment') {
            // Navigate to specific post without URL change
            if (navData.videoId) {
              // Find and scroll to video
              const index = filteredVideos.findIndex((v: any) => v.id === navData.videoId)
              if (index !== -1) {
                setCurrentVideoIndex(index)
              }
            } else if (navData.postId) {
              const index = filteredVideos.findIndex((v: any) => v.id === navData.postId)
              if (index !== -1) {
                setCurrentVideoIndex(index)
              }
            }
          } else if (navData.type === 'mention' || navData.type === 'tag') {
            if (navData.videoId) {
              const index = filteredVideos.findIndex((v: any) => v.id === navData.videoId)
              if (index !== -1) {
                setCurrentVideoIndex(index)
              }
            } else if (navData.postId) {
              const index = filteredVideos.findIndex((v: any) => v.id === navData.postId)
              if (index !== -1) {
                setCurrentVideoIndex(index)
              }
            }
          } else if (navData.type === 'playlist_add') {
            router.push('/playlist')
          }
        }
      } catch (error) {
        logger.error('Failed to handle pending navigation:', error)
      }
    }

    // Handle immediate notification clicks (when app is already open)
    const handleNotificationClick = (event: CustomEvent) => {
      const navData = event.detail
      
      if (navData.type === 'message' && navData.conversationId) {
        router.push(`/messages?conversation=${navData.conversationId}`)
      } else if (navData.type === 'live_join' || navData.type === 'live_start') {
        if (navData.streamId) {
          router.push(`/livestream?stream=${navData.streamId}`)
        } else {
          router.push('/livestream')
        }
      } else if (navData.type === 'follow') {
        router.push(`/profile?user=${navData.username}`)
      } else if (navData.type === 'like' || navData.type === 'repost' || navData.type === 'comment') {
        // Navigate to specific post without URL change
        if (navData.videoId) {
          const index = filteredVideos.findIndex((v: any) => v.id === navData.videoId)
          if (index !== -1) {
            setCurrentVideoIndex(index)
          }
        } else if (navData.postId) {
          const index = filteredVideos.findIndex((v: any) => v.id === navData.postId)
          if (index !== -1) {
            setCurrentVideoIndex(index)
          }
        }
      } else if (navData.type === 'mention' || navData.type === 'tag') {
        if (navData.videoId) {
          const index = filteredVideos.findIndex((v: any) => v.id === navData.videoId)
          if (index !== -1) {
            setCurrentVideoIndex(index)
          }
        } else if (navData.postId) {
          const index = filteredVideos.findIndex((v: any) => v.id === navData.postId)
          if (index !== -1) {
            setCurrentVideoIndex(index)
          }
        }
      } else if (navData.type === 'playlist_add') {
        router.push('/playlist')
      }
    }

    // Check for pending navigation on mount and after videos load
    if (filteredVideos.length > 0) {
      handlePendingNavigation()
    }

    // Listen for notification click events
    window.addEventListener('notification-clicked', handleNotificationClick as EventListener)

    return () => {
      window.removeEventListener('notification-clicked', handleNotificationClick as EventListener)
    }
  }, [router, filteredVideos])

  // Track views (swipes) when a video becomes current
  useEffect(() => {
    if (filteredVideos.length === 0 || !filteredVideos[currentVideoIndex]) return
    
    const currentVideo = filteredVideos[currentVideoIndex]
    const videoId = currentVideo.id
    
    // Only increment if this video hasn't been viewed in this session
    if (!viewedVideos.has(videoId)) {
      setVideoSwipes((prev: Record<string, number>) => ({
        ...prev,
        [videoId]: (prev[videoId] || currentVideo.swipes || 0) + 1
      }))
      setViewedVideos((prev: Set<string>) => {
        const newSet = new Set(prev)
        newSet.add(videoId)
        return newSet
      })
    }

    // Initialize music playing state for current video if it has music
    if (currentVideo.music && musicPlaying[videoId] === undefined) {
      setMusicPlaying(prev => ({
        ...prev,
        [videoId]: true // Music starts playing when video becomes active
      }))
    }
  }, [currentVideoIndex, filteredVideos, viewedVideos, musicPlaying])

  // Throttled scroll handler for better performance (mobile)
  const handleScroll = useCallback(
    throttle((e: React.WheelEvent) => {
      if (filteredVideos.length === 0) return
      
      if (e.deltaY > 0 && currentVideoIndex < filteredVideos.length - 1) {
        setCurrentVideoIndex((prev: number) => prev + 1)
      } else if (e.deltaY < 0 && currentVideoIndex > 0) {
        setCurrentVideoIndex((prev: number) => prev - 1)
      }
    }, 150), // Reduced throttle for better responsiveness
    [currentVideoIndex, filteredVideos.length]
  )

  // Swipe up handler (next video)
  const handleSwipeUp = useCallback(() => {
    if (filteredVideos.length === 0) return
    if (currentVideoIndex < filteredVideos.length - 1) {
      setCurrentVideoIndex((prev: number) => prev + 1)
    }
  }, [currentVideoIndex, filteredVideos.length])

  // Swipe down handler (previous video)
  const handleSwipeDown = useCallback(() => {
    if (filteredVideos.length === 0) return
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex((prev: number) => prev - 1)
    }
  }, [currentVideoIndex, filteredVideos.length])

  // Get swipe gesture handlers
  const swipeHandlers = useSwipeGesture(handleSwipeUp, handleSwipeDown, 50)

  // Handle like video
  const handleLike = useCallback((videoId: string, username: string) => {
    const currentVideo = filteredVideos.find((v: any) => v.id === videoId)
    if (!currentVideo) return
    
    const isLiked = likedVideos.has(videoId)
    
    if (!isLiked) {
      // Add to liked videos set
      setLikedVideos((prev: Set<string>) => {
        const newSet = new Set(prev)
        newSet.add(videoId)
        return newSet
      })
      
      // Save liked video to localStorage
      try {
        const storedLiked = localStorage.getItem('artistcase-liked-videos')
        const likedList = storedLiked ? JSON.parse(storedLiked) : []
        
        // Check if video already exists in list
        if (!likedList.find((v: any) => v.id === videoId)) {
          const likedVideo = {
            id: videoId,
            src: currentVideo.src,
            username: currentVideo.username,
            displayName: (currentVideo as any).displayName || currentVideo.username,
            avatar: (currentVideo as any).avatar || '👤',
            likes: currentVideo.likes || 0,
            comments: currentVideo.comments || 0,
            shares: currentVideo.shares || 0,
            swipes: currentVideo.swipes || 0,
            music: currentVideo.music || null,
            thumbnail: (currentVideo as any).thumbnail || currentVideo.src,
            likedAt: Date.now(),
          }
          likedList.unshift(likedVideo) // Add to beginning
          localStorage.setItem('artistcase-liked-videos', JSON.stringify(likedList))
        }
      } catch (error) {
        logger.error('Failed to save liked video:', error)
      }
      
      // Create notification for the video owner (only if not liking own content)
      // In real app, you'd check current user vs video owner
      const videoOwner = currentVideo.username
      // Simulate current user as 'currentuser' - in real app, get from auth
      if (videoOwner !== 'currentuser') {
        createNotification({
          type: 'like',
          username: 'currentuser', // In real app, get from auth
          displayName: 'You',
          avatar: '👤',
          message: 'liked your reel',
          videoId: videoId,
          postId: videoId,
        })
      }
    }
    
    // Navigate to liked page when like button is clicked
    router.push('/liked')
  }, [filteredVideos, likedVideos, router])
  
  // Handle repost video (toggle repost) - TikTok style
  const handleRepost = useCallback((videoId: string) => {
    const currentVideo = filteredVideos.find((v: any) => v.id === videoId)
    if (!currentVideo) return
    
    // Get original username (handle reposted videos)
    const originalUsername = (currentVideo as any).originalUsername || currentVideo.username
    const currentUser = 'currentuser' // In real app, get from auth
    
    const wasReposted = hasUserReposted(videoId, currentUser)
    const isNowReposted = toggleRepost(videoId, originalUsername, currentUser, 'reel')
    
    // Update local state
    setRepostedVideos((prev: Set<string>) => {
      const newSet = new Set(prev)
      if (isNowReposted) {
        newSet.add(videoId)
      } else {
        newSet.delete(videoId)
      }
      return newSet
    })
    
    // Update repost count
    setRepostCounts((prev: Record<string, number>) => ({
      ...prev,
      [videoId]: (prev[videoId] || currentVideo.shares || 0) + (isNowReposted ? 1 : -1)
    }))
    
    // Create notification only when reposting (not when undoing)
    if (isNowReposted && !wasReposted) {
      // In real app, check current user vs video owner
      if (originalUsername !== currentUser) {
        createNotification({
          type: 'repost',
          username: currentUser, // In real app, get from auth
          displayName: 'You',
          avatar: '👤',
          message: 'reposted your reel',
          videoId: videoId,
          postId: videoId,
        })
      }
    }
  }, [filteredVideos])
  
  // Mobile App Only - No Desktop Chat

  // Load stories from localStorage
  useEffect(() => {
    const loadStories = () => {
      try {
        const storedStories = localStorage.getItem('artistcase-stories')
        if (storedStories) {
          const stories = JSON.parse(storedStories)
          // Group stories by user
          const grouped: { [key: string]: any } = {}
          stories.forEach((story: any) => {
            if (!grouped[story.username]) {
              grouped[story.username] = {
                username: story.username,
                avatar: story.avatar || '👤',
                isActive: true,
                hasNewStory: true,
                stories: [],
              }
            }
            grouped[story.username].stories.push({
              ...story,
              timestamp: new Date(story.timestamp),
            })
          })
          const userStoriesList = Object.values(grouped)
          if (userStoriesList.length > 0) {
            setUserStories(userStoriesList as any)
          }
        }
      } catch (error) {
        logger.error('Failed to load stories:', error)
      }
    }

    loadStories()
    
    // Listen for new stories
    const handleStoryCreated = () => {
      loadStories()
    }
    window.addEventListener('story-created', handleStoryCreated)
    
    return () => {
      window.removeEventListener('story-created', handleStoryCreated)
    }
  }, [])

  // Prefetch routes for faster navigation (Mobile App Only)
  useEffect(() => {
    const prefetchRoutes = ['/profile', '/upload', '/livestream', '/messages', '/playlist', '/stories/create']
    prefetchRoutes.forEach((route) => {
      router.prefetch(route)
    })
  }, [router])

  return (
    <>
      {showSplash && (
        <SplashScreen
          duration={2500}
          onComplete={() => {
            setShowSplash(false)
            // Mark splash as shown so it only appears on first app open
            if (typeof window !== 'undefined') {
              localStorage.setItem('artistcase-splash-shown', 'true')
            }
          }}
        />
      )}
      {/* Mobile App Only - TikTok-Style Full-Screen Video Feed */}
      {/* Mobile App Only - No Desktop Features */}

      {/* TikTok-Style Full-Screen Video Feed - Mobile App Only */}
      <div 
        className="fixed inset-0 swipe-container no-select overflow-hidden bg-black z-10" 
        style={{ 
          width: '100vw', 
          height: '100dvh',
          maxWidth: '100vw',
          maxHeight: '100dvh',
          minWidth: '100vw',
          minHeight: '100dvh',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          margin: 0,
          padding: 0,
          position: 'fixed'
        }}
      >
        {/* Stories Bar - Instagram Style - Shows when clicking home */}
        <div className="absolute top-16 left-0 right-0 z-30 bg-gradient-to-b from-black via-black/80 to-transparent px-4 py-2">
          <StoriesBar userStories={userStories} />
        </div>

        {/* Top Navigation Bar - TikTok Style - Slightly Lowered for Mobile Screen Fit */}
        <div className="absolute top-2 left-0 right-0 z-30 bg-gradient-to-b from-black via-black/80 to-transparent px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            {/* LIVE Indicator */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="text-white text-xs font-bold">LIVE</span>
              </div>
            </div>
            {/* Navigation Tabs */}
            <div className="flex items-center gap-4 flex-1 justify-center">
              <button
                type="button"
                onClick={() => setFeedTab('forYou')}
                className={`font-semibold text-sm pb-1 transition-colors ${
                  feedTab === 'forYou' ? 'text-white border-b-2 border-white' : 'text-gray-400 border-b-2 border-transparent'
                } cursor-pointer`}
              >
                For You
              </button>
              <button
                type="button"
                onClick={() => setFeedTab('following')}
                className={`font-semibold text-sm pb-1 transition-colors ${
                  feedTab === 'following' ? 'text-white border-b-2 border-white' : 'text-gray-400 border-b-2 border-transparent'
                } cursor-pointer`}
              >
                Following
              </button>
            </div>
            {/* Search Icon */}
            <button
              onClick={() => router.push('/search')}
              className="text-white active:text-purple-300 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Video Feed Container - Full Screen Vertical - Mobile App Only */}
        <div
          className="flex flex-col transition-transform duration-500 ease-out"
          style={{
            width: '100vw',
            // When there are no videos, this must still take up screen height.
            // Otherwise the empty-state content renders at the top and overlaps
            // the fixed/absolute header UI (StoriesBar/top nav).
            height: filteredVideos.length === 0 ? '100dvh' : `${filteredVideos.length * 100}dvh`,
            maxWidth: '100vw',
            transform: `translateY(-${currentVideoIndex * 100}%)`,
            position: 'relative',
            margin: 0,
            padding: 0
          }}
          onWheel={handleScroll}
          onTouchStart={swipeHandlers.onTouchStart}
          onTouchMove={swipeHandlers.onTouchMove}
          onTouchEnd={swipeHandlers.onTouchEnd}
        >
          {filteredVideos.map((video: any, index: number) => (
            <div
              key={video.id}
              className="flex items-center justify-center bg-black flex-shrink-0 relative"
              style={{
                width: '100vw',
                height: '100dvh',
                maxWidth: '100vw',
                maxHeight: '100dvh',
                minWidth: '100vw',
                minHeight: '100dvh',
                position: 'absolute',
                top: `${index * 100}%`,
                left: 0,
                right: 0,
                margin: 0,
                padding: 0
              }}
            >
              {/* Full Screen Video - iOS Optimized - Mobile Fit - Mobile App Only */}
              <div 
                className="absolute inset-0" 
                style={{ 
                  width: '100vw', 
                  height: '100dvh',
                  maxWidth: '100vw',
                  maxHeight: '100dvh',
                  minWidth: '100vw',
                  minHeight: '100dvh',
                  overflow: 'hidden',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  margin: 0,
                  padding: 0
                }}
              >
                {(() => {
                if (video.music && !musicRefs.current[video.id]) {
                  musicRefs.current[video.id] = { current: null } as React.MutableRefObject<{
                    toggleMusic: () => void
                    isMusicPlaying: () => boolean
                  } | null>
                }
                return (
                  <VideoPlayer
                    key={video.id}
                    src={video.src}
                    autoPlay={index === currentVideoIndex}
                    showLogo={video.hasArtistcaseLogo !== false}
                    musicSrc={video.music ? `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${video.id}.mp3` : undefined}
                    musicRef={video.music ? musicRefs.current[video.id] : undefined}
                    onMusicToggle={(isPlaying) => {
                      setMusicPlaying(prev => ({
                        ...prev,
                        [video.id]: isPlaying
                      }))
                    }}
                  />
                )
              })()}
              </div>

              {/* TikTok-Style Overlays */}
              {index === currentVideoIndex && (
                <>
                  {/* Creator Info on Left - TikTok Style */}
                  <div className="absolute left-4 z-20 text-white max-w-[70%]" style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
                    <button
                      onClick={() => router.push(`/profile?user=${(video as any).originalUsername || video.username}`)}
                      className="flex items-center gap-2 mb-2"
                    >
                      <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-lg border-2 border-white">
                        {(video as any).avatar || video.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-base">{(video as any).displayName || `@${(video as any).originalUsername || video.username}`}</div>
                        <div className="text-xs text-gray-300">{(video as any).originalUsername || video.username}</div>
                      </div>
                      <button className="ml-2 px-4 py-1 bg-white text-black rounded-full text-sm font-semibold active:bg-gray-200 transition-colors">
                        Follow
                      </button>
                    </button>
                    
                    {/* Music Info */}
                    {video.music && (
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                        </svg>
                        <span className="text-xs font-semibold">{(video as any).music.name || video.music.name}</span>
                        <span className="text-xs opacity-75">•</span>
                        <span className="text-xs opacity-75">{(video as any).music.artist || video.music.artist}</span>
                      </div>
                    )}
                  </div>

                  {/* Caption and Post Text - Above Comments Button */}
                  {(video as any).caption && (
                    <div 
                      className="absolute left-4 right-20 z-20 px-2 mb-2" 
                      style={{ bottom: 'calc(11rem + env(safe-area-inset-bottom, 0px))' }}
                    >
                      <p className="text-white text-sm leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        <span className="font-bold">{(video as any).originalUsername || video.username}</span>{' '}
                        <span>{(video as any).caption}</span>
                      </p>
                    </div>
                  )}

                  {/* Action Buttons on Right - TikTok Style */}
                  <div className="absolute right-4 flex flex-col gap-5 items-center z-20" style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
                    {/* Profile Picture with Follow */}
                    <button
                      onClick={() => router.push(`/profile?user=${(video as any).originalUsername || video.username}`)}
                      className="relative"
                    >
                      <div className="w-14 h-14 bg-purple-600 rounded-full flex items-center justify-center text-xl border-2 border-white">
                        {(video as any).avatar || video.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center border-2 border-black">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                    </button>

                    {/* Like Button */}
                    <button 
                      onClick={() => handleLike(video.id, video.username)}
                      className="flex flex-col items-center gap-1 text-white active:scale-110 transition-transform"
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm ${
                        likedVideos.has(video.id) ? 'bg-red-500 bg-opacity-80' : 'bg-white bg-opacity-20'
                      }`}>
                        <svg className={`w-6 h-6 ${likedVideos.has(video.id) ? 'text-white' : 'text-white'}`} fill={likedVideos.has(video.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </div>
                      <span className="text-xs font-semibold">{video.likes || 0}</span>
                    </button>

                    {/* Music Pause/Play Button - Only show if video has music */}
                    {video.music && (
                      <button 
                        onClick={() => {
                          const ref = musicRefs.current[video.id]
                          if (ref?.current) {
                            ref.current.toggleMusic()
                            setMusicPlaying(prev => ({
                              ...prev,
                              [video.id]: ref.current!.isMusicPlaying()
                            }))
                          }
                        }}
                        className="flex flex-col items-center gap-1 text-white active:scale-110 transition-transform"
                      >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm ${
                          musicPlaying[video.id] ? 'bg-purple-500 bg-opacity-80' : 'bg-white bg-opacity-20'
                        }`}>
                          {musicPlaying[video.id] ? (
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                            </svg>
                          ) : (
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      </button>
                    )}

                    {/* Comment Button */}
                    <button className="flex flex-col items-center gap-1 text-white active:scale-110 transition-transform">
                      <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <span className="text-xs font-semibold">{video.comments || 0}</span>
                    </button>

                    {/* Repost/Share Button */}
                    <button 
                      onClick={() => handleRepost(video.id)}
                      className={`flex flex-col items-center gap-1 active:scale-110 transition-transform ${
                        hasUserReposted(video.id, 'currentuser') ? 'text-purple-400' : 'text-white'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm ${
                        hasUserReposted(video.id, 'currentuser') 
                          ? 'bg-purple-500 bg-opacity-80' 
                          : 'bg-white bg-opacity-20'
                      }`}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                      </div>
                      <span className="text-xs font-semibold">
                        {repostCounts[video.id] !== undefined ? repostCounts[video.id] : video.shares || 0}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}

          {/* Empty State */}
          {filteredVideos.length === 0 && (
            <div className="flex flex-col items-center justify-center p-8 text-center text-white relative z-40">
              <svg className="w-24 h-24 text-purple-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h2 className="text-white text-2xl font-bold mb-2">Your Feed is Empty</h2>
              <p className="text-gray-300 mb-6 max-w-md">
                Follow users to see their content in your feed, or upload your own content to get started!
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => router.push('/search')}
                  className="px-6 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                >
                  Discover Users
                </button>
                <button
                  onClick={() => router.push('/upload')}
                  className="px-6 py-3 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
                >
                  Upload Content
                </button>
              </div>
            </div>
          )}
        </div>
      </div>


      {/* Share to Story Modal */}
      {shareToStoryPost && (
        <ShareToStoryModal
          post={shareToStoryPost}
          isOpen={!!shareToStoryPost}
          onClose={() => setShareToStoryPost(null)}
          onShared={() => {
            // Show success notification or refresh stories
            setShareToStoryPost(null)
          }}
        />
      )}
    </>
  )
}
