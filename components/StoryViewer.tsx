'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Logo from './Logo'
import { createNotification } from '@/utils/notifications'

interface Story {
  id: string
  username: string
  avatar: string
  media: string
  type: 'image' | 'video'
  timestamp: Date
  tags?: string[]
  mentions?: string[]
  music?: {
    name: string
    artist: string
  }
}

interface StoryViewerProps {
  stories: Story[]
  currentIndex: number
  onClose: () => void
  onNext: () => void
  onPrevious: () => void
}

const StoryViewer: React.FC<StoryViewerProps> = ({
  stories,
  currentIndex,
  onClose,
  onNext,
  onPrevious,
}) => {
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [reactions, setReactions] = useState<{ [storyId: string]: string[] }>({})
  const [showReactions, setShowReactions] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const currentStory = stories[currentIndex]

  // Load reactions from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('artistcase-story-reactions')
      if (stored) {
        setReactions(JSON.parse(stored))
      }
    } catch (error) {
      // Failed to load reactions
    }
  }, [])

  // Reaction emojis
  const reactionEmojis = ['❤️', '🔥', '😍', '😮', '😂', '👍']

  useEffect(() => {
    // Reset progress when story changes
    setProgress(0)

    if (isPaused) {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
      if (videoRef.current) {
        videoRef.current.pause()
      }
      return
    }

    // Start progress
    const duration = 5000 // 5 seconds per story
    const interval = 100
    const increment = (100 / duration) * interval

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          onNext()
          return 0
        }
        return prev + increment
      })
    }, interval)

    // Auto-play video
    if (currentStory.type === 'video' && videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
    }

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }
  }, [currentIndex, isPaused, onNext, currentStory])

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const width = rect.width

    if (clickX < width / 3) {
      onPrevious()
    } else if (clickX > (width * 2) / 3) {
      onNext()
    } else {
      setIsPaused(!isPaused)
    }
  }

  const formatTag = (tag: string) => {
    return tag.startsWith('#') ? tag : `#${tag}`
  }

  const formatMention = (mention: string) => {
    return mention.startsWith('@') ? mention : `@${mention}`
  }

  // Handle story reaction
  const handleReaction = useCallback((emoji: string) => {
    if (!currentStory) return

    const storyId = currentStory.id
    const currentUser = 'currentuser' // In real app, get from auth
    const storyOwner = currentStory.username

    // Don't react to own story
    if (storyOwner === currentUser) {
      return
    }

    // Save reaction
    const updatedReactions = { ...reactions }
    if (!updatedReactions[storyId]) {
      updatedReactions[storyId] = []
    }
    
    // Check if user already reacted (remove if same emoji, add if different)
    const existingIndex = updatedReactions[storyId].findIndex((r: string) => r.startsWith(`${currentUser}:`))
    if (existingIndex >= 0) {
      updatedReactions[storyId][existingIndex] = `${currentUser}:${emoji}`
    } else {
      updatedReactions[storyId].push(`${currentUser}:${emoji}`)
    }

    setReactions(updatedReactions)
    localStorage.setItem('artistcase-story-reactions', JSON.stringify(updatedReactions))

    // Create notification for story owner
    createNotification({
      type: 'message',
      username: currentUser,
      displayName: 'You',
      avatar: '👤',
      message: `reacted ${emoji} to your story`,
      storyId: storyId,
      conversationId: `story-reaction-${storyId}`,
    })

    // Create message in chat
    try {
      const messagesKey = 'artistcase-messages'
      const storedMessages = localStorage.getItem(messagesKey)
      const allMessages = storedMessages ? JSON.parse(storedMessages) : {}
      
      const conversationId = `story-reaction-${storyOwner}`
      if (!allMessages[conversationId]) {
        allMessages[conversationId] = []
      }

      const reactionMessage = {
        id: `reaction-${Date.now()}`,
        username: currentUser,
        displayName: 'You',
        avatar: '👤',
        message: `reacted ${emoji} to your story`,
        timestamp: new Date(),
        type: 'story_reaction',
        storyId: storyId,
        storyMedia: currentStory.media,
        emoji: emoji,
      }

      allMessages[conversationId].push(reactionMessage)
      localStorage.setItem(messagesKey, JSON.stringify(allMessages))

      // Dispatch event to update messages page
      window.dispatchEvent(new CustomEvent('new-message', { 
        detail: { conversationId, message: reactionMessage } 
      }))
    } catch (error) {
      // Failed to save message
    }

    // Hide reactions after selection
    setShowReactions(false)
  }, [currentStory, reactions])

  return (
    <div className="fixed inset-0 z-50 bg-black" style={{ height: '100dvh' }}>
      {/* Progress bars */}
      <div className="absolute top-0 left-0 right-0 p-4 z-10">
        <div className="flex gap-1">
          {stories.map((_, index) => (
            <div
              key={index}
              className="flex-1 h-1 bg-white bg-opacity-30 rounded-full overflow-hidden"
            >
              <div
                className={`h-full bg-white transition-all ${
                  index < currentIndex
                    ? 'w-full'
                    : index === currentIndex
                    ? 'w-full'
                    : 'w-0'
                }`}
                style={
                  index === currentIndex
                    ? { width: `${progress}%`, transition: 'width 0.1s linear' }
                    : {}
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Story content - Instagram Style Mobile Fit */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        onClick={handleClick}
        style={{ height: '100dvh' }}
      >
        {currentStory.type === 'video' ? (
          <video
            ref={videoRef}
            src={currentStory.media}
            className="w-full h-full object-cover"
            style={{ 
              maxHeight: '100dvh',
              width: '100vw',
              height: '100dvh',
              objectFit: 'cover',
              objectPosition: 'center'
            }}
            loop={false}
            playsInline
            webkit-playsinline="true"
            preload="auto"
            onEnded={onNext}
          />
        ) : (
          <img
            src={currentStory.media}
            alt={`${currentStory.username}'s story`}
            className="w-full h-full object-cover"
            style={{ maxHeight: '100dvh' }}
          />
        )}

        {/* Logo watermark - Mobile Optimized */}
        <div className="absolute top-4 left-4">
          <Logo size={24} />
        </div>

        {/* User info - Mobile Optimized */}
        <div className="absolute top-20 left-4 flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-base border-2 border-white">
            {currentStory.avatar}
          </div>
          <div>
            <div className="text-white font-bold text-sm">{currentStory.username}</div>
            <div className="text-white text-[10px] opacity-75">
              {currentStory.timestamp.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        </div>

        {/* Music info - Mobile Optimized */}
        {currentStory.music && (
          <div className="absolute top-20 right-4 flex items-center gap-1.5 bg-black bg-opacity-60 rounded-full px-3 py-1.5">
            <div className="w-3 h-3 bg-purple-500 rounded-full flex items-center justify-center">
              <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
              </svg>
            </div>
            <div className="text-white text-xs">
              <span className="font-semibold">{currentStory.music.name}</span>
              <span className="opacity-75"> • {currentStory.music.artist}</span>
            </div>
          </div>
        )}

        {/* Tags and Mentions overlay - Mobile Optimized */}
        {(currentStory.tags?.length || currentStory.mentions?.length) && (
          <div className="absolute bottom-16 left-2 right-2 space-y-1">
            {currentStory.tags?.map((tag, index) => (
              <div
                key={`tag-${index}`}
                className="inline-block bg-purple-600 bg-opacity-90 text-white px-2 py-0.5 rounded-full text-xs font-semibold mr-1.5 mb-1"
              >
                {formatTag(tag)}
              </div>
            ))}
            {currentStory.mentions?.map((mention, index) => (
              <div
                key={`mention-${index}`}
                className="inline-block bg-pink-600 bg-opacity-90 text-white px-2 py-0.5 rounded-full text-xs font-semibold mr-1.5 mb-1"
              >
                {formatMention(mention)}
              </div>
            ))}
          </div>
        )}

        {/* Pause indicator */}
        {isPaused && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
            <div className="w-16 h-16 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Reaction Button - Bottom Center */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          setShowReactions(!showReactions)
        }}
        className="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-20 w-12 h-12 bg-black bg-opacity-60 rounded-full flex items-center justify-center text-white active:bg-opacity-80 transition-colors"
        aria-label="React to story"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>

      {/* Reaction Picker - Shows when reaction button is clicked */}
      {showReactions && (
        <div 
          className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-30 bg-black bg-opacity-90 rounded-full px-4 py-2 flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          {reactionEmojis.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleReaction(emoji)}
              className="text-2xl active:scale-125 transition-transform active:scale-150 touch-manipulation"
              aria-label={`React with ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-20 w-10 h-10 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white active:bg-opacity-70 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Navigation hints */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white text-xs opacity-50">
        Tap to pause • Swipe left/right to navigate • Tap 😊 to react
      </div>
    </div>
  )
}

export default StoryViewer
