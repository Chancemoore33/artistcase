'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'
import LiveStreamPlayer from '@/components/LiveStreamPlayer'
import NotificationCenter from '@/components/NotificationCenter'
import { createNotification } from '@/utils/notifications'
import useSwipeGesture from '@/utils/touchGestures'
import { toggleRepost, hasUserReposted } from '@/utils/reposts'
import { logger } from '@/utils/logger'
import { freeUpStorageSpace, saveWithRetry } from '@/utils/storageCleanup'

// Avoid Next.js prerender/export errors from `useSearchParams()`.
export const dynamic = 'force-dynamic'

// Mock active livestreams
const mockLiveStreams = [
  {
    id: '1',
    username: 'artist1',
    displayName: 'Creative Artist',
    title: 'Creating my latest masterpiece! 🎨',
    viewers: 1250,
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    avatar: '👤',
  },
  {
    id: '2',
    username: 'artist2',
    displayName: 'Digital Creator',
    title: 'Live art session - come watch! ✨',
    viewers: 890,
    thumbnail: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    avatar: '🎨',
  },
  {
    id: '3',
    username: 'artist3',
    displayName: 'Music Producer',
    title: 'Making beats live 🎵',
    viewers: 2340,
    thumbnail: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    avatar: '✨',
  },
]

export default function LiveStreamPage() {
  const router = useRouter()
  const [selectedStream, setSelectedStream] = useState<string | null>(null)
  const [currentStreamIndex, setCurrentStreamIndex] = useState<number | null>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamTitle, setStreamTitle] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const [streamStarted, setStreamStarted] = useState(false)
  const [isJointStream, setIsJointStream] = useState(false)
  const [jointStreamUsers, setJointStreamUsers] = useState<Array<{ username: string; displayName: string; avatar: string }>>([])
  const [inviteUsername, setInviteUsername] = useState('')
  const [viewers, setViewers] = useState(0)
  const [chatMessages, setChatMessages] = useState<Array<{ username: string; message: string; timestamp?: Date }>>([])
  const [caption, setCaption] = useState('')
  const [currentStreamId, setCurrentStreamId] = useState<string | null>(null)
  const [showShareToast, setShowShareToast] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [joinHostUsername, setJoinHostUsername] = useState<string | null>(null)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showClipModal, setShowClipModal] = useState(false)
  const [showPostStreamOptions, setShowPostStreamOptions] = useState(false)
  const [savedStreamBlob, setSavedStreamBlob] = useState<Blob | null>(null)
  const [clipStartTime, setClipStartTime] = useState(0)
  const [clipEndTime, setClipEndTime] = useState(30)
  const [isRecording, setIsRecording] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Mock current user
  const currentUser = {
    username: 'currentuser',
    displayName: 'Current User',
    avatar: '👤',
  }

  // Mock followers list
  const mockFollowers = [
    { username: 'follower1', displayName: 'Follower One', avatar: '🎨' },
    { username: 'follower2', displayName: 'Follower Two', avatar: '✨' },
    { username: 'follower3', displayName: 'Follower Three', avatar: '🎭' },
    { username: 'artist1', displayName: 'Creative Artist', avatar: '👤' },
    { username: 'artist2', displayName: 'Digital Creator', avatar: '🎨' },
  ]
  
  const [showUserPicker, setShowUserPicker] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Get followed users for joint stream invitations
  const { getFollowedUsers } = require('@/utils/following')
  const followedUsersList = getFollowedUsers()
  
  // Filter users based on search query
  const filteredUsers = mockFollowers.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  ).filter(user => followedUsersList.includes(user.username) || searchQuery)

  const formatNumber = (num: number) => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  // Start clipping the livestream
  const startClipping = async () => {
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        streamRef.current = stream
        
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'video/webm;codecs=vp8,opus',
        })
        
        const chunks: BlobPart[] = []
        
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data)
          }
        }
        
        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' })
          setRecordedBlob(blob)
          setIsRecording(false)
        }
        
        mediaRecorder.start()
        mediaRecorderRef.current = mediaRecorder
        setIsRecording(true)
        
        // Auto-stop after clip duration
        setTimeout(() => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop()
            setIsRecording(false)
          }
        }, clipEndTime * 1000)
      } else {
        // Fallback: use canvas to record from video element
        // Stream not active - handled silently
      return
      }
    } catch (error) {
      logger.error('Failed to start clipping:', error)
      // Error handled - user can try again
    }
  }

  // Stop clipping
  const stopClipping = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  // Upload clip to feed as reel
  const uploadClipToFeed = () => {
    if (!recordedBlob) return
    
    try {
      // Create object URL for preview
      const videoUrl = URL.createObjectURL(recordedBlob)
      
      // Get saved posts from localStorage
      const feedKey = 'artistcase-user-posts'
      const saved = localStorage.getItem(feedKey)
      const posts = saved ? JSON.parse(saved) : []
      
      // Create new post from clip
      const newPost = {
        id: `clip_${Date.now()}`,
        src: videoUrl,
        thumbnail: videoUrl,
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar,
        type: 'video',
        caption: `Reel from livestream: ${streamTitle || 'Untitled Stream'}`,
        likes: 0,
        comments: 0,
        shares: 0,
        swipes: 0,
        uploadedAt: Date.now(),
        hasArtistcaseLogo: true,
        isUserUpload: true,
        isLivestreamClip: true,
        originalStreamTitle: streamTitle,
      }
      
      // Save with quota error handling and automatic space freeing
      try {
        posts.unshift(newPost)
        // Keep only last 50 posts to prevent overflow
        const limitedPosts = posts.slice(0, 50)
        
        // Try saving with automatic retry and space freeing
        if (!saveWithRetry(feedKey, limitedPosts, 3)) {
          // If saveWithRetry failed, free space and try one more manual attempt
          freeUpStorageSpace()
          const reducedPosts = posts.slice(0, 15)
          reducedPosts.unshift(newPost)
          const finalPosts = reducedPosts.slice(0, 15)
          
          if (!saveWithRetry(feedKey, finalPosts, 1)) {
            logger.error('Failed to save clip after freeing space')
            createNotification({
              type: 'message',
              username: currentUser.username,
              displayName: 'System',
              avatar: currentUser.avatar,
              message: 'Storage full. Free up space on your device and try again.',
            })
            return
          }
        }
        
        // Dispatch event to notify other components
        window.dispatchEvent(new CustomEvent('new-post-uploaded'))
      } catch (error: any) {
        logger.error('Failed to save clip:', error)
        freeUpStorageSpace()
        
        // Final attempt with freed space
        try {
          const reducedPosts = posts.slice(0, 10)
          reducedPosts.unshift(newPost)
          const finalPosts = reducedPosts.slice(0, 10)
          localStorage.setItem(feedKey, JSON.stringify(finalPosts))
          window.dispatchEvent(new CustomEvent('new-post-uploaded'))
        } catch (finalError) {
          createNotification({
            type: 'message',
            username: currentUser.username,
            displayName: 'System',
            avatar: currentUser.avatar,
            message: 'Storage full. Free up space on your device and try again.',
          })
          return
        }
      }
      
      // Show success notification
      createNotification({
        type: 'message',
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar,
        message: 'Livestream reel uploaded to feed!',
        postId: newPost.id,
      })
      
      // Close modal and reset
      setShowClipModal(false)
      setRecordedBlob(null)
      setIsRecording(false)
      setSavedStreamBlob(null)
      
      // Stop stream after clip is uploaded
      handleClipComplete()
      
      // Optionally navigate to feed
      router.push('/')
    } catch (error) {
      logger.error('Failed to upload clip:', error)
      // Error handled - user can try again
    }
  }

  // Generate shareable link for livestream
  const getShareLink = (streamId: string, username?: string) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
    if (username) {
      return `${baseUrl}/livestream?stream=${streamId}&user=${username}`
    }
    return `${baseUrl}/livestream?stream=${streamId}`
  }

  // Handle sharing livestream link
  const handleShareStream = useCallback(async (streamId: string, username?: string, streamTitle?: string) => {
    const shareLink = getShareLink(streamId, username)
    const shareText = streamTitle 
      ? `Check out this livestream: ${streamTitle}` 
      : 'Check out this livestream on Artistcase!'

    // Try Web Share API first (mobile support)
    if (navigator.share) {
      try {
        await navigator.share({
          title: streamTitle || 'Artistcase Livestream',
          text: shareText,
          url: shareLink,
        })
        return
      } catch (error: any) {
        // User cancelled or error occurred, fall back to clipboard
        if (error.name !== 'AbortError') {
          logger.error('Error sharing:', error)
        }
      }
    }

    // Fallback to clipboard
    try {
      await navigator.clipboard.writeText(shareLink)
      setShowShareToast(true)
      setTimeout(() => setShowShareToast(false), 3000)
    } catch (error) {
      logger.error('Failed to copy link:', error)
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = shareLink
      textArea.style.position = 'fixed'
      textArea.style.opacity = '0'
      document.body.appendChild(textArea)
      textArea.select()
      try {
        document.execCommand('copy')
        setShowShareToast(true)
        setTimeout(() => setShowShareToast(false), 3000)
      } catch (err) {
        logger.error('Failed to copy link:', err)
        // Fallback handled - link can be shared manually
      }
      document.body.removeChild(textArea)
    }
  }, [])

  // Handle repost livestream - TikTok style
  const handleRepostStream = useCallback((streamId: string, username: string) => {
    const currentUser = 'currentuser' // In real app, get from auth
    const wasReposted = hasUserReposted(streamId, currentUser)
    const isNowReposted = toggleRepost(streamId, username, currentUser, 'livestream')
    
    // Create notification only when reposting (not when undoing)
    if (isNowReposted && !wasReposted) {
      if (username !== currentUser) {
        createNotification({
          type: 'repost',
          username: currentUser,
          displayName: 'You',
          avatar: '👤',
          message: 'reposted your livestream',
          postId: streamId,
          videoId: streamId,
        })
      }
    }
  }, [])

  const startStream = async () => {
    if (!streamTitle.trim()) {
      // Stream title required - validation will show error
      return
      return
    }

    // In a real app, this would connect to a streaming service
    setIsStreaming(true)
    setStreamStarted(true)
    
    // Request camera/microphone access
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }

      // Create stream ID
      const streamId = `stream-${Date.now()}`
      setCurrentStreamId(streamId)

      // Notify all followers that user is going live
      mockFollowers.forEach(follower => {
        createNotification({
          type: 'live_start',
          username: currentUser.username,
          displayName: currentUser.displayName,
          avatar: currentUser.avatar,
          message: `${currentUser.displayName} is going live: ${streamTitle}`,
          streamId: streamId,
        })
      })

      // Simulate viewer count
      setViewers(1)
      const viewerInterval = setInterval(() => {
        setViewers(prev => prev + Math.floor(Math.random() * 3))
      }, 5000)

      return () => clearInterval(viewerInterval)
    } catch (error) {
      logger.error('Error accessing media devices:', error)
      // Permissions error - handled by browser
      setIsStreaming(false)
      setStreamStarted(false)
    }
  }

  const inviteToJointStream = (username?: string) => {
    const userToInvite = username || inviteUsername.trim()
    if (!userToInvite) {
      // Username required - handled by UI
      return
      return
    }

    // Find user in mock followers or create new user
    const invitedUser = mockFollowers.find(u => u.username === userToInvite) || {
      username: userToInvite,
      displayName: userToInvite.charAt(0).toUpperCase() + userToInvite.slice(1),
      avatar: '👤',
    }

    if (!jointStreamUsers.find(u => u.username === userToInvite)) {
      if (jointStreamUsers.length >= 3) {
        // Maximum reached - handled by UI
        return
        return
      }
      
      setJointStreamUsers([...jointStreamUsers, invitedUser])
      
      // Notify the invited user
      createNotification({
        type: 'live_join',
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar,
        message: `${currentUser.displayName} invited you to join their joint livestream`,
        streamId: currentStreamId || `stream-${Date.now()}`,
        conversationId: `joint-stream-${Date.now()}`,
      })

      setInviteUsername('')
      setShowUserPicker(false)
      setSearchQuery('')
      setIsJointStream(true)
    } else {
      // User already added - handled by UI
      return
    }
  }

  const removeJointUser = (username: string) => {
    setJointStreamUsers(jointStreamUsers.filter(u => u.username !== username))
    if (jointStreamUsers.length === 1) {
      setIsJointStream(false)
    }
  }

  const stopStream = () => {
    // Show modal to ask if user wants to save the stream
    setShowSaveModal(true)
  }

  const confirmStopStream = async (saveToProfile: boolean, clipAndUpload: boolean = false) => {
    // If clip and upload is requested, show clip modal first before stopping stream
    if (clipAndUpload) {
      setShowSaveModal(false)
      // Keep stream running and show clip modal
      setShowClipModal(true)
      return // Don't stop stream yet, let user clip first
    }
    
    if (saveToProfile && videoRef.current) {
      // Save stream recording to profile
      try {
        // Get saved streams from localStorage
        const savedStreamsStr = localStorage.getItem('artistcase-saved-streams')
        const savedStreams = savedStreamsStr ? JSON.parse(savedStreamsStr) : []
        
        // Create stream entry
        const streamEntry = {
          id: `stream_${Date.now()}`,
          title: streamTitle || 'Untitled Stream',
          thumbnail: videoRef.current.currentTime > 0 ? videoRef.current.src : null,
          streamUrl: videoRef.current.src,
          duration: videoRef.current.duration || 0,
          viewers: viewers,
          createdAt: new Date().toISOString(),
          savedAt: new Date().toISOString(),
        }
        
        savedStreams.push(streamEntry)
        localStorage.setItem('artistcase-saved-streams', JSON.stringify(savedStreams))
        
        // Show success notification
        createNotification({
          type: 'message',
          username: currentUser.username,
          displayName: currentUser.displayName,
          avatar: currentUser.avatar,
          message: 'Livestream saved to your profile',
        })
      } catch (error) {
        logger.error('Failed to save stream:', error)
      }
    }
    
    // Stop media recorder if recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    
    // Stop stream tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    
    setIsStreaming(false)
    setStreamStarted(false)
    setStreamTitle('')
    setCurrentStreamId(null)
    setJointStreamUsers([])
    setIsJointStream(false)
    setViewers(0)
    setChatMessages([])
    setShowSaveModal(false)
    setRecordedBlob(null)
    setIsRecording(false)
  }
  
  // Handle clip completion and stream stopping
  const handleClipComplete = () => {
    // After clip is uploaded, stop the stream
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    
    setIsStreaming(false)
    setStreamStarted(false)
    setStreamTitle('')
    setCurrentStreamId(null)
    setJointStreamUsers([])
    setIsJointStream(false)
    setViewers(0)
    setChatMessages([])
  }

  // Handle joint stream invitation from notification
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const join = params.get('join')
      const host = params.get('host')
      const streamId = params.get('stream')

      if (join === 'true' && host) {
        setShowJoinModal(true)
        setJoinHostUsername(host)
        if (streamId) {
          setSelectedStream(streamId)
          const index = mockLiveStreams.findIndex(s => s.id === streamId)
          if (index !== -1) {
            setCurrentStreamIndex(index)
          }
        }
      }
    } catch {
      // no-op
    }
  }, [])

  // Handle accepting joint stream invitation
  const acceptJointStreamInvite = () => {
    if (joinHostUsername) {
      // Add current user to the joint stream
      const hostUser = mockFollowers.find(u => u.username === joinHostUsername) || {
        username: joinHostUsername,
        displayName: joinHostUsername.charAt(0).toUpperCase() + joinHostUsername.slice(1),
        avatar: '👤',
      }
      
      // In a real app, this would join the actual stream
      setJointStreamUsers([hostUser])
      setIsJointStream(true)
      setIsStreaming(true)
      setStreamStarted(true)
      startStream() // Start streaming as a joint streamer
      
      setShowJoinModal(false)
      setJoinHostUsername(null)
      
      // Clean up URL params
      router.push('/livestream')
    }
  }

  // Set initial stream index when stream is selected
  useEffect(() => {
    if (selectedStream) {
      const index = mockLiveStreams.findIndex(s => s.id === selectedStream)
      if (index !== -1) {
        setCurrentStreamIndex(index)
      }
    } else {
      setCurrentStreamIndex(null)
    }
  }, [selectedStream])

  const currentStreamData = currentStreamIndex !== null ? mockLiveStreams[currentStreamIndex] : null

  // Swipe up handler (next stream)
  const handleSwipeUp = useCallback(() => {
    if (currentStreamIndex === null || mockLiveStreams.length === 0) return
    if (currentStreamIndex < mockLiveStreams.length - 1) {
      const nextIndex = currentStreamIndex + 1
      setCurrentStreamIndex(nextIndex)
      setSelectedStream(mockLiveStreams[nextIndex].id)
    }
  }, [currentStreamIndex])

  // Swipe down handler (previous stream)
  const handleSwipeDown = useCallback(() => {
    if (currentStreamIndex === null || mockLiveStreams.length === 0) return
    if (currentStreamIndex > 0) {
      const prevIndex = currentStreamIndex - 1
      setCurrentStreamIndex(prevIndex)
      setSelectedStream(mockLiveStreams[prevIndex].id)
    } else {
      // Swipe down on first stream goes back to list
      setSelectedStream(null)
      setCurrentStreamIndex(null)
    }
  }, [currentStreamIndex])

  // Get swipe gesture handlers
  const swipeHandlers = useSwipeGesture(handleSwipeUp, handleSwipeDown, 50)

  return (
    <>
      {/* Joint Stream Join Modal */}
      {showJoinModal && joinHostUsername && (
        <div className="fixed inset-0 z-[100] bg-black bg-opacity-90 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-lg border border-purple-700 p-6 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                🎥
              </div>
              <h2 className="text-white text-2xl font-bold mb-2">Joint Livestream Invitation</h2>
              <p className="text-gray-300">
                <span className="font-semibold text-purple-300">@{joinHostUsername}</span> invited you to join their joint livestream!
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={acceptJointStreamInvite}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 active:from-purple-700 active:to-pink-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Accept & Join Stream
              </button>
              <button
                onClick={() => {
                  setShowJoinModal(false)
                  setJoinHostUsername(null)
                  router.push('/livestream')
                }}
                className="w-full px-6 py-3 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
        {/* Mobile App Only - No Desktop Navigation */}
      <div className="w-full h-full px-4 py-4">
        {isStreaming ? (
          /* Streaming View */
          <div className="space-y-4">
            <div className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-4">
              <div className="flex flex-col gap-3 mb-4">
                <h2 className="text-xl font-bold text-white">You're Live!</h2>
                <div className="flex items-center gap-2 flex-wrap">
                  {currentStreamId && (
                    <button
                      onClick={() => handleShareStream(currentStreamId, currentUser.username, streamTitle)}
                      className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                      title="Share livestream link"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                      Share Link
                    </button>
                  )}
                  <button
                    onClick={() => setShowClipModal(true)}
                    className="px-4 py-2 bg-blue-600 active:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Clip Stream
                  </button>
                  <button
                    onClick={stopStream}
                    className="px-4 py-2 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors"
                  >
                    End Stream
                  </button>
                </div>
              </div>
              
              <div className="mb-4 space-y-4">
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Stream Title *
                  </label>
                  <input
                    type="text"
                    value={streamTitle}
                    onChange={(e) => setStreamTitle(e.target.value)}
                    placeholder="What are you streaming about?"
                    className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Joint Stream Section */}
                <div className="border-t border-purple-700 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-white text-sm font-medium">
                      Joint Stream
                    </label>
                    <button
                      onClick={() => setIsJointStream(!isJointStream)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                        isJointStream
                          ? 'bg-purple-600 text-white'
                          : 'bg-white bg-opacity-10 text-gray-300'
                      }`}
                    >
                      {isJointStream ? 'Enabled' : 'Enable'}
                    </button>
                  </div>

                  {isJointStream && (
                    <div className="space-y-3">
                      <div className="flex flex-col gap-2">
                        <div className="flex-1 relative">
                          <input
                            type="text"
                            value={inviteUsername}
                            onChange={(e) => {
                              setInviteUsername(e.target.value)
                              setSearchQuery(e.target.value)
                              if (e.target.value) {
                                setShowUserPicker(true)
                              }
                            }}
                            onFocus={() => setShowUserPicker(true)}
                            placeholder="Search users to invite..."
                            className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                            onKeyPress={(e) => e.key === 'Enter' && inviteToJointStream()}
                          />
                          {/* User Picker Dropdown */}
                          {showUserPicker && (
                            <>
                              <div 
                                className="fixed inset-0 z-40" 
                                onClick={() => {
                                  setShowUserPicker(false)
                                  setSearchQuery('')
                                }}
                              />
                              <div className="absolute top-full left-0 right-0 mt-2 bg-purple-900 bg-opacity-95 backdrop-blur-md rounded-lg border border-purple-700 shadow-2xl z-50 max-h-60 overflow-y-auto">
                                {filteredUsers.length > 0 ? (
                                  <div className="p-2 space-y-1">
                                    {filteredUsers.slice(0, 5).map((user) => (
                                      <button
                                        key={user.username}
                                        onClick={() => inviteToJointStream(user.username)}
                                        className="w-full flex items-center gap-3 p-2 active:bg-purple-800 active:bg-opacity-50 rounded-lg transition-colors text-left"
                                      >
                                        <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-lg flex-shrink-0">
                                          {user.avatar}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="text-white text-sm font-medium truncate">{user.displayName}</div>
                                          <div className="text-gray-400 text-xs truncate">@{user.username}</div>
                                        </div>
                                        {jointStreamUsers.find(u => u.username === user.username) && (
                                          <div className="text-purple-400 text-xs">Added</div>
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="p-4 text-center text-gray-400 text-sm">
                                    No users found
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                        <button
                          onClick={() => inviteToJointStream()}
                          className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors text-sm flex items-center justify-center gap-2"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          <span>Invite</span>
                        </button>
                      </div>
                      <div className="text-xs text-gray-400">
                        Max 3 users (including you). Invited users will receive a notification.
                      </div>

                      {jointStreamUsers.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-white text-xs font-medium">Joined Users:</div>
                          {jointStreamUsers.map((user) => (
                            <div
                              key={user.username}
                              className="flex items-center justify-between bg-white bg-opacity-10 p-2 rounded-lg"
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-sm">
                                  {user.avatar}
                                </div>
                                <div>
                                  <div className="text-white text-sm font-medium">{user.displayName}</div>
                                  <button
                                    onClick={(e) => {
                                      e.preventDefault()
                                      e.stopPropagation()
                                      router.push(`/profile?user=${user.username}`)
                                    }}
                                    className="text-gray-400 text-xs active:text-purple-300 transition-colors  underline"
                                    title={`View @${user.username}'s profile`}
                                  >
                                    @{user.username}
                                  </button>
                                </div>
                              </div>
                              <button
                                onClick={() => removeJointUser(user.username)}
                                className="text-red-400 active:text-red-300 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative aspect-video bg-black rounded-lg overflow-hidden max-h-[calc(100vh-20rem)]">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span className="text-white text-xs font-bold">LIVE</span>
                </div>
                <div className="absolute top-4 right-4 bg-black bg-opacity-50 px-3 py-1 rounded-full flex items-center gap-1">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-white text-xs font-semibold">{formatNumber(viewers)} viewers</span>
                </div>
                
                {/* Joint Stream Users - Prominent Display */}
                {isJointStream && jointStreamUsers.length > 0 && (
                  <div className="absolute bottom-16 left-4 bg-gradient-to-r from-purple-900 to-pink-900 bg-opacity-90 backdrop-blur-md px-4 py-3 rounded-lg border border-purple-500 shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-white text-xs font-bold flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Joint Livestream
                      </div>
                      <div className="text-purple-300 text-xs font-semibold">
                        {jointStreamUsers.length + 1} streamers
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Current user */}
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-sm border-2 border-white shadow-lg">
                          {currentUser.avatar}
                        </div>
                        <span className="text-white text-xs mt-1 truncate max-w-[60px]">You</span>
                      </div>
                      {/* Joint stream users */}
                      {jointStreamUsers.map((user) => (
                        <div key={user.username} className="flex flex-col items-center">
                          <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-sm border-2 border-purple-400 shadow-lg">
                            {user.avatar}
                          </div>
                          <button
                            onClick={() => router.push(`/profile?user=${user.username}`)}
                            className="text-white text-xs mt-1 truncate max-w-[60px] active:text-purple-300 transition-colors underline"
                            title={`@${user.username}`}
                          >
                            {user.displayName.split(' ')[0]}
                          </button>
                        </div>
                      ))}
                      {jointStreamUsers.length < 3 && (
                        <button
                          onClick={() => {
                            setShowUserPicker(true)
                            setInviteUsername('')
                          }}
                          className="w-10 h-10 bg-white bg-opacity-20 active:bg-opacity-30 rounded-full flex items-center justify-center text-white border-2 border-dashed border-white border-opacity-50 transition-colors"
                          title="Invite another user"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {/* Logo Watermark - Prominent on Livestream */}
                <div className="absolute bottom-4 right-4 z-10 opacity-90">
                  <Logo size={48} />
                </div>
                {/* Logo also in top-right for visibility */}
                <div className="absolute top-16 right-4 z-10 opacity-80">
                  <Logo size={40} />
                </div>
              </div>
            </div>
          </div>
        ) : selectedStream && currentStreamData ? (
          /* Viewing a Stream - Full Screen Twitch-style Mobile Layout */
          <div
            className="fixed inset-0 z-50 bg-black swipe-container no-select overflow-hidden"
            style={{ paddingBottom: 'calc(4rem + env(safe-area-inset-bottom, 0px))' }}
            onTouchStart={swipeHandlers.onTouchStart}
            onTouchMove={swipeHandlers.onTouchMove}
            onTouchEnd={swipeHandlers.onTouchEnd}
          >
            {/* Back Button - Overlay */}
            <button
              onClick={() => {
                setSelectedStream(null)
                setCurrentStreamIndex(null)
              }}
              className="absolute top-16 left-4 z-30 w-10 h-10 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white active:bg-opacity-70 transition-colors"
              aria-label="Back to streams"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            {/* Stream Counter - Top Center */}
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 bg-black bg-opacity-50 px-3 py-1 rounded-full">
              <span className="text-white text-sm font-medium">
                {currentStreamIndex !== null && `${currentStreamIndex + 1} / ${mockLiveStreams.length}`}
              </span>
            </div>

            {/* Full Screen Stream - Twitch-style Mobile Layout */}
            <div className="absolute inset-0 flex flex-col">
              <LiveStreamPlayer
                streamUrl={currentStreamData.streamUrl}
                username={currentStreamData.username}
                displayName={currentStreamData.displayName}
                title={currentStreamData.title}
                viewers={currentStreamData.viewers}
                maxViewers={5000}
                isLive={true}
                showLogo={true}
                chatMessages={[
                  { username: 'user1', message: 'Amazing stream!', timestamp: new Date() },
                  { username: 'user2', message: 'Love your work!', timestamp: new Date() },
                  { username: 'user3', message: 'Keep it up!', timestamp: new Date() },
                  { username: 'SkyhighCam', message: 'yea he really like her lowkey', timestamp: new Date() },
                  { username: 'ogfc3398', message: 'facts', timestamp: new Date() },
                  { username: 'IRISHYSHANE17', message: 'real deal', timestamp: new Date() },
                ]}
                caption="You can't like how i think little tj and ruby"
                onSendMessage={(message) => {
                  setChatMessages(prev => [...prev, {
                    username: 'You',
                    message,
                    timestamp: new Date()
                  }])
                }}
              />
            </div>

          </div>
        ) : (
          /* Stream List */
          <div className="space-y-4">
            <div className="flex flex-col gap-4">
              <h1 className="text-2xl font-bold text-white">Live Streams</h1>
              <button
                onClick={startStream}
                className="px-6 py-2 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
                Go Live
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {mockLiveStreams.map((stream) => (
                <div
                  key={stream.id}
                  className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 overflow-hidden  active:scale-95 transition-transform"
                  onClick={() => setSelectedStream(stream.id)}
                >
                  <div className="relative aspect-video">
                    <img
                      src={stream.thumbnail}
                      alt={stream.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 flex items-center gap-2 bg-red-600 px-2 py-1 rounded-full">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      <span className="text-white text-xs font-bold">LIVE</span>
                    </div>
                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 px-2 py-1 rounded-full flex items-center gap-1">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-white text-xs font-semibold">{formatNumber(stream.viewers)}</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-2xl">
                        {stream.avatar}
                      </div>
                      <div className="flex-1">
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            router.push(`/profile?user=${stream.username}`)
                          }}
                          className="font-bold text-white active:text-purple-300 transition-colors  underline"
                          title={`View @${stream.username}'s profile`}
                        >
                          @{stream.username}
                        </button>
                        <div className="text-sm text-gray-300">{stream.displayName}</div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          handleShareStream(stream.id, stream.username, stream.title)
                        }}
                        className="p-2 text-white active:text-purple-300 transition-colors"
                        title="Share livestream link"
                        aria-label="Share livestream"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-white text-sm">{stream.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Share Link Toast Notification */}
      {showShareToast && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 transition-opacity duration-300">
          <div className="bg-black bg-opacity-80 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-medium">Link copied to clipboard!</span>
          </div>
        </div>
      )}

      {/* Save Stream Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-[100] bg-black bg-opacity-90 flex items-center justify-center p-4">
          <div className="bg-purple-900 bg-opacity-95 backdrop-blur-md rounded-2xl border border-purple-700 p-6 w-full max-w-md">
            <h3 className="text-white text-xl font-bold mb-4">End Livestream</h3>
            <p className="text-gray-300 text-sm mb-6">
              What would you like to do before ending your livestream?
            </p>
            <div className="space-y-3">
              <button
                onClick={() => confirmStopStream(true, false)}
                className="w-full px-4 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save to Profile
              </button>
              <button
                onClick={() => confirmStopStream(false, true)}
                className="w-full px-4 py-3 bg-blue-600 active:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Clip & Upload as Reel
              </button>
              <button
                onClick={() => confirmStopStream(true, true)}
                className="w-full px-4 py-3 bg-green-600 active:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save & Clip as Reel
              </button>
              <button
                onClick={() => confirmStopStream(false, false)}
                className="w-full px-4 py-3 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
              >
                Just End Stream
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clip Stream Modal */}
      {showClipModal && (
        <div className="fixed inset-0 z-[100] bg-black bg-opacity-90 flex items-center justify-center p-4">
          <div className="bg-purple-900 bg-opacity-95 backdrop-blur-md rounded-2xl border border-purple-700 p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white text-xl font-bold">Clip Livestream</h3>
              <button
                onClick={() => {
                  setShowClipModal(false)
                  if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                    mediaRecorderRef.current.stop()
                  }
                  setIsRecording(false)
                }}
                className="text-gray-400 active:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <p className="text-gray-300 text-sm mb-6">
              {savedStreamBlob 
                ? 'Create a clip from your livestream to upload as a reel to your feed'
                : 'Create a clip from your livestream to upload to your feed'}
            </p>

            {/* Clip Duration Selection */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Clip Duration (seconds)
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    min="5"
                    max="60"
                    value={clipEndTime}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 30
                      setClipEndTime(Math.min(60, Math.max(5, val)))
                    }}
                    className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="30"
                  />
                  <span className="text-gray-300 text-sm">seconds</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Maximum 60 seconds</p>
              </div>

              {/* Recording Status */}
              {isRecording && (
                <div className="flex items-center gap-2 text-red-400">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">Recording clip...</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowClipModal(false)
                  if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                    mediaRecorderRef.current.stop()
                  }
                  setIsRecording(false)
                }}
                className="flex-1 px-4 py-3 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              {!isRecording ? (
                <button
                  onClick={startClipping}
                  className="flex-1 px-4 py-3 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Start Recording Clip
                </button>
              ) : (
                <button
                  onClick={stopClipping}
                  className="flex-1 px-4 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                  </svg>
                  Stop & Save Clip
                </button>
              )}
            </div>

            {/* Preview recorded clip */}
            {recordedBlob && !isRecording && (
              <div className="mt-6 pt-6 border-t border-purple-700">
                <p className="text-white text-sm font-medium mb-3">Clip Ready!</p>
                <video
                  src={URL.createObjectURL(recordedBlob)}
                  controls
                  className="w-full rounded-lg mb-4"
                />
                <button
                  onClick={uploadClipToFeed}
                  className="w-full px-4 py-3 bg-green-600 active:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Upload as Reel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    </>
  )
}
