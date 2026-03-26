'use client'

import React, { useRef, useEffect, useState, memo } from 'react'
import Logo from './Logo'
import { optimizeVideoElement } from '@/utils/optimizeVideos'

interface ChatMessage {
  username: string
  message: string
  timestamp?: Date
}

interface JointStreamUser {
  username: string
  displayName: string
  avatar: string
}

interface LiveStreamPlayerProps {
  streamUrl?: string
  username: string
  displayName?: string
  title?: string
  viewers?: number
  maxViewers?: number
  isLive?: boolean
  showLogo?: boolean
  chatMessages?: ChatMessage[]
  caption?: string
  onSendMessage?: (message: string) => void
  jointStreamUsers?: JointStreamUser[]
}

const LiveStreamPlayer: React.FC<LiveStreamPlayerProps> = memo(({
  streamUrl,
  username,
  displayName,
  title,
  viewers = 0,
  maxViewers = 5000,
  isLive = true,
  showLogo = true,
  chatMessages = [],
  caption,
  onSendMessage,
  jointStreamUsers = [],
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if (videoRef.current && streamUrl) {
      optimizeVideoElement(videoRef.current)
      videoRef.current.play().catch(() => {
        // Autoplay was prevented
      })
      setIsPlaying(true)
    }
  }, [streamUrl])

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toLocaleString()
  }

  return (
    <div className="relative w-full h-full bg-black flex flex-col">
      {/* Header - Artistcase Logo and Controls (Mobile-first like Twitch) */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black via-black/80 to-transparent px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Logo size={28} />
          <span className="text-white font-bold text-lg">Artistcase</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 text-white active:bg-white/10 rounded transition-colors" aria-label="Minimize">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
            </svg>
          </button>
          <button className="p-2 text-white active:bg-white/10 rounded transition-colors" aria-label="Close">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Viewer Count - Prominent Display (like Twitch with comma formatting) */}
      <div className="absolute top-16 left-4 z-20">
        <div className="flex items-center gap-2 bg-black/70 backdrop-blur-md px-4 py-2.5 rounded-full border border-white/10">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
          </svg>
          <span className="text-white text-lg font-bold">{viewers.toLocaleString()} viewers</span>
        </div>
      </div>
      
      {/* Secondary Viewer Count - Bottom Right Overlay (like Twitch) */}
      <div className="absolute bottom-32 right-4 z-20 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
        <span className="text-white text-xs font-semibold">{viewers.toLocaleString()} viewers</span>
      </div>

      {/* Video Player - Full Screen */}
      <div className="relative flex-1 w-full overflow-hidden">
        {streamUrl ? (
          <video
            ref={videoRef}
            src={streamUrl}
            className="w-full h-full object-cover"
            loop
            playsInline
            onClick={togglePlay}
            autoPlay
            preload="metadata"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900 to-indigo-900 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white text-lg">Connecting to stream...</p>
            </div>
          </div>
        )}

        {/* Live Badge - Top Left */}
        {isLive && (
          <div className="absolute top-16 right-4 z-20 flex items-center gap-2 bg-red-600 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="text-white text-xs font-bold">LIVE</span>
          </div>
        )}

        {/* Artistcase Logo Watermark - Prominent on Every Stream */}
        {showLogo && (
          <>
            <div className="absolute top-20 right-4 z-20 opacity-90">
              <Logo size={48} />
            </div>
            <div className="absolute bottom-24 right-4 z-20 opacity-80">
              <Logo size={36} />
            </div>
          </>
        )}

        {/* Joint Stream Users Display */}
        {jointStreamUsers && jointStreamUsers.length > 0 && (
          <div className="absolute bottom-32 left-4 bg-gradient-to-r from-purple-900 to-pink-900 bg-opacity-90 backdrop-blur-md px-3 py-2 rounded-lg border border-purple-500 shadow-lg z-20">
            <div className="flex items-center justify-between mb-1">
              <div className="text-white text-xs font-bold flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Joint Stream
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xs border-2 border-white">
                {username.charAt(0).toUpperCase()}
              </div>
              {jointStreamUsers.map((user, index) => (
                <div key={user.username} className="flex items-center gap-1">
                  {index === 0 && <span className="text-white text-xs">+</span>}
                  <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-xs border-2 border-purple-400">
                    {user.avatar}
                  </div>
                  {index < jointStreamUsers.length - 1 && (
                    <span className="text-white text-xs">+</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Play/Pause overlay */}
        {!isPlaying && streamUrl && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30  z-10"
            onClick={togglePlay}
          >
            <div className="w-16 h-16 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-purple-600 ml-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Chat Section - Below Video (Mobile-first like Twitch) */}
      {chatMessages.length > 0 && (
        <div className="w-full bg-black/90 backdrop-blur-md border-t border-purple-800 flex flex-col max-h-[40vh]">
          {/* Chat Header with LIVE Button */}
          <div className="px-4 py-2 border-b border-purple-800 flex items-center justify-between">
            <h3 className="text-white font-bold text-sm">Live Chat</h3>
            <button className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
              LIVE
            </button>
          </div>

          {/* Messages - Scrollable */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {chatMessages.map((msg, index) => (
              <div key={index} className="text-white text-sm break-words leading-relaxed">
                <span className="font-semibold text-purple-300">{msg.username}:</span>{' '}
                <span className="text-white">{msg.message}</span>
              </div>
            ))}
          </div>

          {/* Chat Input */}
          {onSendMessage && (
            <div className="px-3 py-2 border-t border-purple-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      const input = e.target as HTMLInputElement
                      if (input.value.trim()) {
                        onSendMessage(input.value.trim())
                        input.value = ''
                      }
                    }
                  }}
                  placeholder="Say something..."
                  className="flex-1 px-3 py-2 bg-white/10 border border-purple-600 rounded-lg text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    const input = e.currentTarget.parentElement?.querySelector('input') as HTMLInputElement
                    if (input && input.value.trim()) {
                      onSendMessage(input.value.trim())
                      input.value = ''
                    }
                  }}
                  className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Streamer Info and Actions - Below Chat (Twitch-style) */}
      <div className="w-full bg-black/95 backdrop-blur-md border-t border-purple-800 px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              if (typeof window !== 'undefined') {
                window.location.href = `/profile?user=${username}`
              }
            }}
            className="text-white font-bold text-base active:text-purple-300 transition-colors underline"
            title={`View @${username}'s profile`}
          >
            {displayName || `@${username}`}
          </button>
          <button className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Follow
          </button>
        </div>
        {title && (
          <p className="text-gray-300 text-sm mb-3">{title}</p>
        )}
        
        {/* Bottom Actions - Share, Copy, Save (Twitch-style) */}
        <div className="flex items-center justify-around pt-3 border-t border-purple-800">
          <button className="flex flex-col items-center gap-1 text-white active:text-purple-300 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            <span className="text-xs">Share</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-white active:text-purple-300 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <span className="text-xs">Copy</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-white active:text-purple-300 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="text-xs">Save</span>
          </button>
        </div>
      </div>
    </div>
  )
})

LiveStreamPlayer.displayName = 'LiveStreamPlayer'

export default LiveStreamPlayer
