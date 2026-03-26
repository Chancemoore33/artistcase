'use client'

import React, { useRef, useEffect, useState, memo, useCallback } from 'react'
import Logo from './Logo'
import { optimizeVideoElement } from '@/utils/optimizeVideos'

interface VideoPlayerProps {
  src: string
  poster?: string
  autoPlay?: boolean
  showLogo?: boolean
  musicSrc?: string
  onMusicToggle?: (isPlaying: boolean) => void
  musicRef?: React.MutableRefObject<{ toggleMusic: () => void; isMusicPlaying: () => boolean } | null>
}

const VideoPlayer: React.FC<VideoPlayerProps> = memo(({
  src,
  poster,
  autoPlay = true,
  showLogo = true,
  musicSrc,
  onMusicToggle,
  musicRef,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(autoPlay)
  const [isMusicPlaying, setIsMusicPlaying] = useState(autoPlay && !!musicSrc)

  useEffect(() => {
    if (videoRef.current) {
      optimizeVideoElement(videoRef.current)
      
      // iOS optimization - set video attributes for better performance
      videoRef.current.setAttribute('playsinline', 'true')
      videoRef.current.setAttribute('webkit-playsinline', 'true')
      videoRef.current.setAttribute('x5-playsinline', 'true')
      videoRef.current.setAttribute('x5-video-player-type', 'h5')
      videoRef.current.setAttribute('x5-video-player-fullscreen', 'true')
      videoRef.current.setAttribute('x5-video-orientation', 'portrait')
      
      // iOS performance optimization
      videoRef.current.style.transform = 'translateZ(0)'
      videoRef.current.style.webkitTransform = 'translateZ(0)'
      videoRef.current.style.willChange = 'transform'
      
      // Auto-play or pause based on prop
      if (autoPlay) {
        videoRef.current.play().catch(() => {
          // Autoplay was prevented
        })
        setIsPlaying(true)
      } else {
        videoRef.current.pause()
        setIsPlaying(false)
      }
    }
    if (audioRef.current && musicSrc) {
      audioRef.current.volume = 0.3 // Lower volume for background music
      if (autoPlay) {
        audioRef.current.play().catch(() => {
          // Autoplay was prevented
        })
        setIsMusicPlaying(true)
        onMusicToggle?.(true)
      } else {
        audioRef.current.pause()
        setIsMusicPlaying(false)
        onMusicToggle?.(false)
      }
    }
  }, [autoPlay, musicSrc])

  // Sync audio with video
  useEffect(() => {
    const video = videoRef.current
    const audio = audioRef.current

    if (!video || !audio) return

    const syncAudio = () => {
      if (Math.abs(audio.currentTime - video.currentTime) > 0.1) {
        audio.currentTime = video.currentTime
      }
    }

    const handleTimeUpdate = () => {
      if (!video.paused && !audio.paused) {
        syncAudio()
      }
    }

    video.addEventListener('timeupdate', handleTimeUpdate)
    return () => video.removeEventListener('timeupdate', handleTimeUpdate)
  }, [])

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
        if (audioRef.current) {
          audioRef.current.pause()
          setIsMusicPlaying(false)
          onMusicToggle?.(false)
        }
      } else {
        videoRef.current.play()
        if (audioRef.current && musicSrc) {
          audioRef.current.play()
          setIsMusicPlaying(true)
          onMusicToggle?.(true)
        }
      }
      setIsPlaying(!isPlaying)
    }
  }

  const toggleMusic = useCallback(() => {
    if (audioRef.current && musicSrc) {
      if (isMusicPlaying) {
        audioRef.current.pause()
        setIsMusicPlaying(false)
        onMusicToggle?.(false)
      } else {
        audioRef.current.play()
        setIsMusicPlaying(true)
        onMusicToggle?.(true)
      }
    }
  }, [audioRef, musicSrc, isMusicPlaying, onMusicToggle])

  // Expose music control via ref
  useEffect(() => {
    if (musicRef) {
      musicRef.current = {
        toggleMusic,
        isMusicPlaying: () => isMusicPlaying,
      }
    }
  }, [musicRef, isMusicPlaying, toggleMusic])

  return (
    <div 
      className="absolute inset-0 bg-black overflow-hidden group" 
      style={{ 
        width: '100vw', 
        height: '100dvh',
        maxWidth: '100vw',
        maxHeight: '100dvh',
        minWidth: '100vw',
        minHeight: '100dvh',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        margin: 0,
        padding: 0
      }}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="absolute inset-0 object-cover"
        style={{ 
          width: '100vw', 
          height: '100dvh',
          maxWidth: '100vw',
          maxHeight: '100dvh',
          minWidth: '100vw',
          minHeight: '100dvh',
          objectFit: 'cover',
          objectPosition: 'center',
          WebkitTransform: 'translateZ(0)',
          transform: 'translateZ(0)',
          WebkitBackfaceVisibility: 'hidden',
          backfaceVisibility: 'hidden',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          margin: 0,
          padding: 0
        }}
        loop
        playsInline
        onClick={togglePlay}
        preload="auto"
        muted={false}
      />
      {/* Background Music */}
      {musicSrc && (
        <audio
          ref={audioRef}
          src={musicSrc}
          loop
          preload="metadata"
        />
      )}
      
      {/* Logo watermark - Prominent on mobile */}
      {showLogo && (
        <>
          <div className="absolute top-4 right-4 z-10 opacity-90">
            <Logo size={48} />
          </div>
          {/* Additional logo at bottom on mobile for visibility */}
          <div className="absolute bottom-16 right-4 z-10 opacity-80">
            <Logo size={36} />
          </div>
        </>
      )}
      
      {/* Play/Pause overlay - Always clickable for pause control */}
      <div
        className="absolute inset-0 flex items-center justify-center bg-transparent touch-manipulation z-20"
        onClick={togglePlay}
        style={{ pointerEvents: 'auto' }}
      >
        {!isPlaying && (
          <div className="w-20 h-20 min-w-[80px] min-h-[80px] bg-black bg-opacity-60 rounded-full flex items-center justify-center backdrop-blur-sm">
            <svg
              className="w-10 h-10 text-red-500"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
        )}
        {isPlaying && (
          <div className="w-20 h-20 min-w-[80px] min-h-[80px] bg-black bg-opacity-0 rounded-full flex items-center justify-center backdrop-blur-sm opacity-0 active:opacity-100 transition-opacity">
            <svg
              className="w-10 h-10 text-white"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z" />
            </svg>
          </div>
        )}
      </div>
    </div>
  )
})

VideoPlayer.displayName = 'VideoPlayer'

export default VideoPlayer
