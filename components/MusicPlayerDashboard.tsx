'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { PlaylistSong } from './PlaylistManager'
import Logo from '@/Logo'

export default function MusicPlayerDashboard() {
  const router = useRouter()
  const [currentSong, setCurrentSong] = useState<PlaylistSong | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playlist, setPlaylist] = useState<PlaylistSong[]>([])
  const [currentSongIndex, setCurrentSongIndex] = useState(-1)

  // Load playlist from localStorage
  useEffect(() => {
    const loadPlaylist = () => {
      const saved = localStorage.getItem('artistcase-playlist')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          setPlaylist(parsed)
        } catch (e) {
          // Failed to load playlist - will retry
        }
      }
    }

    loadPlaylist()
    
    // Listen for storage changes
    const handleStorageChange = () => {
      loadPlaylist()
    }

    window.addEventListener('storage', handleStorageChange)
    const interval = setInterval(handleStorageChange, 1000)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  // Initialize handleSkipNext callback
  const handleSkipNext = useCallback(() => {
    if (playlist.length === 0) return
    
    // If current song is not in playlist, start from beginning
    if (currentSongIndex === -1) {
      if (playlist.length > 0) {
        setCurrentSongIndex(0)
        setCurrentSong(playlist[0])
        setIsPlaying(true)
      }
      return
    }

    const nextIndex = (currentSongIndex + 1) % playlist.length
    setCurrentSongIndex(nextIndex)
    setCurrentSong(playlist[nextIndex])
    setIsPlaying(true)
  }, [playlist, currentSongIndex])

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
      
      audioRef.current.addEventListener('loadedmetadata', () => {
        setDuration(audioRef.current?.duration || 0)
      })

      audioRef.current.addEventListener('timeupdate', () => {
        setCurrentTime(audioRef.current?.currentTime || 0)
      })

      audioRef.current.addEventListener('ended', () => {
        handleSkipNext()
      })
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [handleSkipNext])

  // Play song when currentSong changes
  useEffect(() => {
    if (currentSong && audioRef.current) {
      // In a real app, you would use the actual audio URL
      // For now, we'll use a mock audio source
      audioRef.current.src = `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${currentSong.id}.mp3`
      
      if (isPlaying) {
        audioRef.current.play().catch((e) => {
          // Failed to play audio - will handle gracefully
        })
      }
    }
  }, [currentSong, isPlaying])

  // Listen for play song events from other components
  useEffect(() => {
    const handlePlaySong = (event: Event) => {
      const customEvent = event as CustomEvent<{ song: PlaylistSong }>
      const song = customEvent.detail.song
      
      // Check if song is in playlist
      const songIndex = playlist.findIndex((s) => s.id === song.id)
      
      if (songIndex !== -1) {
        // Song is in playlist, use its index
        setCurrentSongIndex(songIndex)
        setCurrentSong(playlist[songIndex])
      } else {
        // Song is not in playlist yet, add it temporarily or use it directly
        // For now, we'll use it directly
        setCurrentSong(song)
        setCurrentSongIndex(-1) // Not in playlist
      }
      setIsPlaying(true)
    }

    window.addEventListener('play-song', handlePlaySong)
    
    return () => {
      window.removeEventListener('play-song', handlePlaySong)
    }
  }, [playlist])

  const handlePlayPause = useCallback(() => {
    if (!audioRef.current || !currentSong) return

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play().catch((e) => {
        // Failed to play audio - will handle gracefully
      })
      setIsPlaying(true)
    }
  }, [isPlaying, currentSong])

  const handleSkipPrevious = useCallback(() => {
    if (playlist.length === 0) return
    
    // If current song is not in playlist, start from beginning
    if (currentSongIndex === -1) {
      if (playlist.length > 0) {
        setCurrentSongIndex(0)
        setCurrentSong(playlist[0])
        setIsPlaying(true)
      }
      return
    }

    const prevIndex = currentSongIndex === 0 ? playlist.length - 1 : currentSongIndex - 1
    setCurrentSongIndex(prevIndex)
    setCurrentSong(playlist[prevIndex])
    setIsPlaying(true)
  }, [playlist, currentSongIndex])

  const handleDashboardClick = useCallback(() => {
    router.push('/playlist')
  }, [router])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Don't render if no song is selected
  if (!currentSong) return null

  return (
    <div
      onClick={handleDashboardClick}
      className="fixed bottom-16 left-0 right-0 z-30 bg-purple-900 bg-opacity-95 backdrop-blur-md border-t border-purple-700 shadow-2xl  active:bg-opacity-100 transition-all"
      style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="w-full mx-auto px-4 py-3">
        <div className="flex items-center gap-4">
          {/* Song Cover */}
          <div className="flex-shrink-0 relative">
            {currentSong.coverImage ? (
              <>
                <img
                  src={currentSong.coverImage}
                  alt={`${currentSong.name} cover`}
                  className="w-14 h-14 rounded-lg object-cover"
                />
                {/* Logo Watermark on Song Cover */}
                <div className="absolute bottom-0 right-0 opacity-90">
                  <Logo size={16} />
                </div>
              </>
            ) : (
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                </svg>
              </div>
            )}
          </div>

          {/* Song Info */}
          <div className="flex-1 min-w-0">
            <div className="text-white font-semibold truncate">{currentSong.name}</div>
            <div className="text-gray-300 text-sm truncate">{currentSong.artist}</div>
            <div className="text-gray-400 text-xs mt-1">
              {formatTime(currentTime)} / {formatTime(duration || 0)}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {/* Previous Button */}
            <button
              onClick={handleSkipPrevious}
              disabled={playlist.length === 0}
              className="p-2 text-white active:bg-white active:bg-opacity-10 rounded-full transition-colors disabled:opacity-50 disabled:"
              aria-label="Previous song"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                />
              </svg>
            </button>

            {/* Play/Pause Button */}
            <button
              onClick={handlePlayPause}
              className="p-3 bg-purple-600 active:bg-purple-700 text-white rounded-full transition-colors active:scale-95"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z" />
                </svg>
              ) : (
                <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                </svg>
              )}
            </button>

            {/* Next Button */}
            <button
              onClick={handleSkipNext}
              disabled={playlist.length === 0}
              className="p-2 text-white active:bg-white active:bg-opacity-10 rounded-full transition-colors disabled:opacity-50 disabled:"
              aria-label="Next song"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 5l7 7-7 7M5 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}