'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'
import VideoPlayer from '@/components/VideoPlayer'
import useSwipeGesture from '@/utils/touchGestures'

// Mock liked videos - in real app, fetch from API based on user's liked videos
const mockLikedVideos = [
  {
    id: 'liked1',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    username: 'artist2',
    likes: 8900,
    comments: 234,
    shares: 45,
    swipes: 234000,
    music: {
      name: 'Upbeat Pop',
      artist: 'Artist 1',
    },
  },
  {
    id: 'liked2',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    username: 'artist3',
    likes: 5600,
    comments: 189,
    shares: 32,
    swipes: 145000,
    music: {
      name: 'Chill Vibes',
      artist: 'Artist 2',
    },
  },
  {
    id: 'liked3',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    username: 'artist4',
    likes: 12300,
    comments: 456,
    shares: 78,
    swipes: 456000,
    music: {
      name: 'Electronic Beat',
      artist: 'Artist 3',
    },
  },
  {
    id: 'liked4',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
    username: 'artist5',
    likes: 3400,
    comments: 123,
    shares: 21,
    swipes: 89000,
    music: {
      name: 'Hip Hop Flow',
      artist: 'Artist 4',
    },
  },
]

export default function LikedPostsPage() {
  const router = useRouter()
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)

  // Load liked videos from localStorage (in real app, fetch from API)
  const [likedVideos, setLikedVideos] = useState(mockLikedVideos)

  // Load liked videos from localStorage
  const loadLikedVideos = useCallback(() => {
    try {
      const storedLiked = localStorage.getItem('artistcase-liked-videos')
      if (storedLiked) {
        const parsed = JSON.parse(storedLiked)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLikedVideos(parsed)
        } else {
          setLikedVideos([])
        }
      } else {
        setLikedVideos([])
      }
    } catch (e) {
      // Failed to load liked videos - will retry
      setLikedVideos([])
    }
  }, [])

  useEffect(() => {
    loadLikedVideos()
    
    // Listen for storage changes to update when videos are liked
    const handleStorageChange = () => {
      loadLikedVideos()
    }
    
    window.addEventListener('storage', handleStorageChange)
    // Also poll for changes (in case same-tab updates)
    const interval = setInterval(loadLikedVideos, 1000)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [loadLikedVideos])

  // Swipe up handler (next video)
  const handleSwipeUp = useCallback(() => {
    if (currentVideoIndex < likedVideos.length - 1) {
      setCurrentVideoIndex((prev) => prev + 1)
    }
  }, [currentVideoIndex, likedVideos.length])

  // Swipe down handler (previous video)
  const handleSwipeDown = useCallback(() => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex((prev) => prev - 1)
    }
  }, [currentVideoIndex])

  // Get swipe gesture handlers
  const swipeHandlers = useSwipeGesture(handleSwipeUp, handleSwipeDown, 50)

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  if (likedVideos.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 pb-20">
        <div className="fixed top-0 left-0 right-0 z-50 bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700">
          <div className="flex items-center justify-between h-16 px-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="w-10 h-10 flex items-center justify-center text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-white text-xl font-bold">Liked Posts</h1>
            </div>
          </div>
        </div>

        <div className="pt-20 px-4 pb-24 flex flex-col items-center justify-center min-h-[calc(100vh-5rem)]">
          <svg
            className="w-24 h-24 text-purple-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <h2 className="text-white text-2xl font-bold mb-2">No Liked Posts Yet</h2>
          <p className="text-gray-300 text-center mb-6 max-w-md">
            Start liking posts you enjoy! They'll appear here for easy access.
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
          >
            Discover Posts
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pb-20">
      {/* Fixed Header - Smaller for Mobile */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-black via-black to-transparent p-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white active:bg-opacity-70 transition-colors"
            aria-label="Back"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-white text-base font-bold">Liked Posts</h1>
          <div className="w-9" /> {/* Spacer for centering */}
        </div>
      </div>

      {/* Video Feed - TikTok Style - Full Screen Mobile */}
      <div
        className="fixed inset-0 pt-12 swipe-container no-select overflow-hidden bg-black"
        style={{ width: '100vw', height: '100dvh', paddingTop: '3rem' }}
        onTouchStart={swipeHandlers.onTouchStart}
        onTouchMove={swipeHandlers.onTouchMove}
        onTouchEnd={swipeHandlers.onTouchEnd}
      >
        <div
          className="w-full transition-transform duration-500 ease-out"
          style={{
            width: '100vw',
            height: `${likedVideos.length * 100}dvh`,
            transform: `translateY(-${currentVideoIndex * 100}%)`,
          }}
        >
          {likedVideos.map((video, index) => (
            <div
              key={video.id}
              className="absolute inset-0 w-full h-full bg-black flex-shrink-0"
              style={{ 
                top: `${index * 100}%`,
                width: '100vw', 
                height: '100dvh',
                maxWidth: '100vw',
                maxHeight: '100dvh',
                minHeight: '100dvh'
              }}
            >
              {/* Full Screen Video - iOS Optimized - Mobile Fit */}
              <div 
                className="absolute inset-0" 
                style={{ 
                  width: '100vw', 
                  height: '100dvh',
                  maxWidth: '100vw',
                  maxHeight: '100dvh',
                  overflow: 'hidden',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0
                }}
              >
                <VideoPlayer
                  key={`${video.id}-${index === currentVideoIndex ? 'active' : 'inactive'}`}
                  src={video.src}
                  autoPlay={index === currentVideoIndex}
                  showLogo={true}
                  musicSrc={video.music ? `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${video.id}.mp3` : undefined}
                />
              </div>

              {/* Video Info Overlay - Smaller for Mobile */}
              <div className="absolute left-0 right-0 bg-gradient-to-t from-black via-black to-transparent p-3 z-30" style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 text-white">
                      <button
                        onClick={() => router.push(`/profile?user=${video.username}`)}
                        className="font-bold text-base active:text-purple-300 transition-colors  underline mb-1"
                      >
                        @{video.username}
                      </button>
                      <div className="text-xs opacity-90 mb-1.5">Check out this amazing creation!</div>

                      {/* Swipes (Views) Count */}
                      <div className="flex items-center gap-2 mt-2 mb-2">
                        <svg
                          className="w-4 h-4 text-purple-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        <span className="text-xs font-semibold text-purple-300">
                          {formatNumber(video.swipes)} Swipes
                        </span>
                      </div>

                      {/* Music Info */}
                      {video.music && (
                        <div className="flex items-center gap-2 mt-2">
                          <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                            <svg
                              className="w-2.5 h-2.5 text-white"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                            </svg>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-semibold text-purple-300">{video.music.name}</span>
                            <span className="text-xs opacity-75">•</span>
                            <span className="text-xs opacity-75">{video.music.artist}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              {/* Action Buttons - Smaller for Mobile */}
              <div className="absolute right-2 flex flex-col gap-3 z-30" style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
                  <button className="flex flex-col items-center gap-0.5 text-white active:scale-110 transition-transform">
                    <div className="w-10 h-10 bg-red-500 bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.834a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-5.834a1.5 1.5 0 00-1.5-1.5h-1a1.5 1.5 0 00-1.5 1.5zM11.5 9.5a1.5 1.5 0 00-1.5 1.5v5a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-5a1.5 1.5 0 00-1.5-1.5h-1zM17 8.5a1.5 1.5 0 00-1.5 1.5v6a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-6a1.5 1.5 0 00-1.5-1.5h-1z" />
                      </svg>
                    </div>
                    <span className="text-[10px] font-semibold">{formatNumber(video.likes)}</span>
                  </button>
                  <button className="flex flex-col items-center gap-0.5 text-white active:scale-110 transition-transform">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                    </div>
                    <span className="text-[10px] font-semibold">{formatNumber(video.comments)}</span>
                  </button>
                  <button className="flex flex-col items-center gap-0.5 text-white active:scale-110 transition-transform">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                        />
                      </svg>
                    </div>
                    <span className="text-[10px] font-semibold">{formatNumber(video.shares)}</span>
                  </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}