'use client'

import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import nextDynamic from 'next/dynamic'
import Logo from '@/components/Logo'
import FilterSelector from '@/components/FilterSelector'
import MusicSelector from '@/components/MusicSelector'
import PlaylistManager from '@/components/PlaylistManager'
import LyricsPost, { SongInfo } from '@/components/LyricsPost'
import { logger } from '@/utils/logger'
import { createNotification } from '@/utils/notifications'
import { freeUpStorageSpace, saveWithRetry } from '@/utils/storageCleanup'

// Avoid Next.js prerender/export errors from `useSearchParams()`.
export const dynamic = 'force-dynamic'

// Lazy load heavy MediaEditor component
const MediaEditor = nextDynamic(() => import('@/components/MediaEditor'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <div className="text-white">Loading editor...</div>
    </div>
  ),
})

export default function UploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const [postType, setPostType] = useState<'video' | 'lyrics'>('video')
  
  // Handle type from URL query parameter
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const type = params.get('type')
    if (type === 'photo' || type === 'video') {
      setPostType('video')
      // Trigger file selection if needed
    } else if (type === 'lyrics' || type === 'text') {
      setPostType('lyrics')
    } else if (type === 'music') {
      // For music, we can keep video type but handle differently
      setPostType('video')
    }
    } catch {
      // no-op
    }
  }, [])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [mediaPreview, setMediaPreview] = useState<string | null>(null)
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null)
  const [showEditor, setShowEditor] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [selectedMusic, setSelectedMusic] = useState<string | null>(null)
  const [selectedLyrics, setSelectedLyrics] = useState<string | null>(null)
  const [selectedSongInfo, setSelectedSongInfo] = useState<SongInfo | null>(null)
  const [location, setLocation] = useState<string>('')
  const [caption, setCaption] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setMediaPreview(url)
      
      if (file.type.startsWith('video/')) {
        setMediaType('video')
      } else if (file.type.startsWith('image/')) {
        setMediaType('image')
      }
    }
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          try {
            // Using OpenStreetMap Nominatim API for reverse geocoding (free, no API key needed)
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            )
            const data = await response.json()
            if (data.display_name) {
              setLocation(data.display_name)
            } else {
              setLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
            }
          } catch (error) {
            logger.error('Error getting location:', error)
            setLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
          }
        },
        (error) => {
          logger.error('Geolocation error:', error)
          // Location error - user can enter manually
        }
      )
    } else {
      // Geolocation not supported - user can enter manually
    }
  }

  const applyFilter = (filter: string) => {
    if (!videoRef.current || !canvasRef.current) return
    
    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    if (!ctx) return
    
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    
    ctx.drawImage(video, 0, 0)
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    
    // Apply filter effects
    switch (filter) {
      case 'vintage':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] * 1.1)
          data[i + 1] = Math.min(255, data[i + 1] * 0.95)
          data[i + 2] = Math.min(255, data[i + 2] * 0.9)
        }
        break
      case 'bw':
        for (let i = 0; i < data.length; i += 4) {
          const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
          data[i] = gray
          data[i + 1] = gray
          data[i + 2] = gray
        }
        break
      case 'sepia':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] * 0.393 + data[i + 1] * 0.769 + data[i + 2] * 0.189)
          data[i + 1] = Math.min(255, data[i] * 0.349 + data[i + 1] * 0.686 + data[i + 2] * 0.168)
          data[i + 2] = Math.min(255, data[i] * 0.272 + data[i + 1] * 0.534 + data[i + 2] * 0.131)
        }
        break
      case 'cool':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] * 0.9)
          data[i + 1] = Math.min(255, data[i + 1] * 1.1)
          data[i + 2] = Math.min(255, data[i + 2] * 1.2)
        }
        break
      case 'warm':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] * 1.2)
          data[i + 1] = Math.min(255, data[i + 1] * 1.1)
          data[i + 2] = Math.min(255, data[i + 2] * 0.9)
        }
        break
    }
    
    ctx.putImageData(imageData, 0, 0)
  }

  const handleUpload = async () => {
    if (postType === 'video' && !selectedFile) return
    if (postType === 'lyrics' && !selectedLyrics) return
    
    setIsUploading(true)
    setUploadProgress(0)
    
    // Create video preview URL if available
    let videoSrc = ''
    let thumbnail = ''
    
    if (selectedFile && mediaPreview) {
      videoSrc = mediaPreview
      // Create thumbnail from video or use preview
      if (mediaType === 'video' && videoRef.current) {
        const canvas = document.createElement('canvas')
        canvas.width = videoRef.current.videoWidth || 1080
        canvas.height = videoRef.current.videoHeight || 1920
        const ctx = canvas.getContext('2d')
        if (ctx && videoRef.current) {
          ctx.drawImage(videoRef.current, 0, 0)
          thumbnail = canvas.toDataURL('image/jpeg', 0.8)
        }
      } else if (mediaType === 'image') {
        thumbnail = mediaPreview
      }
    }
    
    // Prepare post data with location and metadata
    const postId = `uploaded-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const postData = {
      id: postId,
      src: videoSrc,
      thumbnail: thumbnail || videoSrc,
      username: 'currentuser', // In real app, get from auth
      displayName: 'You',
      avatar: '👤',
      likes: 0,
      comments: 0,
      shares: 0,
      swipes: 0,
      type: postType,
      location: location || null,
      music: selectedMusic || null,
      filter: selectedFilter,
      uploadedAt: Date.now(),
      hasArtistcaseLogo: true, // All uploads have logo
      caption: caption.trim() || null, // Add caption to post
    }
    
    // Save to localStorage for feed display with quota error handling and automatic space freeing
    const saveToFeed = () => {
      try {
        const feedKey = 'artistcase-user-posts'
        const existingPosts = localStorage.getItem(feedKey)
        const posts = existingPosts ? JSON.parse(existingPosts) : []
        
        // Add new post at the beginning (most recent first)
        posts.unshift(postData)
        
        // Keep only last 50 posts to prevent localStorage overflow
        const limitedPosts = posts.slice(0, 50)
        
        // Try saving with automatic retry and space freeing
        if (!saveWithRetry(feedKey, limitedPosts, 3)) {
          // If saveWithRetry failed, free space and try with reduced posts
          freeUpStorageSpace()
          const reducedPosts = posts.slice(0, 15)
          reducedPosts.unshift(postData)
          const finalPosts = reducedPosts.slice(0, 15)
          
          if (!saveWithRetry(feedKey, finalPosts, 1)) {
            logger.error('Failed to save post after freeing space')
            createNotification({
              type: 'message',
              username: 'currentuser',
              displayName: 'System',
              avatar: '👤',
              message: 'Storage full. Free up space on your device and try again.',
            })
            return
          }
        }
        
        // Dispatch event to notify feed
        window.dispatchEvent(new CustomEvent('new-post-uploaded', { detail: { post: postData } }))
      } catch (error: any) {
        logger.error('Failed to save post to feed:', error)
        
        // Final attempt with freed space
        try {
          freeUpStorageSpace()
          const feedKey = 'artistcase-user-posts'
          const saved = localStorage.getItem(feedKey)
          const posts = saved ? JSON.parse(saved) : []
          posts.unshift(postData)
          const finalPosts = posts.slice(0, 10)
          
          if (saveWithRetry(feedKey, finalPosts, 1)) {
            window.dispatchEvent(new CustomEvent('new-post-uploaded', { detail: { post: postData } }))
          } else {
            createNotification({
              type: 'message',
              username: 'currentuser',
              displayName: 'System',
              avatar: '👤',
              message: 'Storage full. Free up space on your device and try again.',
            })
          }
        } catch (finalError) {
          logger.error('Failed to save post after final attempt:', finalError)
          createNotification({
            type: 'message',
            username: 'currentuser',
            displayName: 'System',
            avatar: '👤',
            message: 'Storage full. Free up space on your device and try again.',
          })
        }
      }
    }
    
    saveToFeed()
    
    // Uploading post - handled by notification system
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + 10
      })
    }, 200)
    
    // Simulate processing with logo watermark
    setTimeout(() => {
      clearInterval(interval)
      setUploadProgress(100)
      setTimeout(() => {
        setIsUploading(false)
        const locationText = location ? ` at ${location}` : ''
        // Success notification will be shown
        router.push('/')
      }, 500)
    }, 2000)
  }

  const getFilterClass = () => {
    const filterClasses: { [key: string]: string } = {
      vintage: 'sepia-50',
      bw: 'grayscale',
      sepia: 'sepia',
      cool: 'brightness-110 contrast-110',
      warm: 'brightness-110 contrast-110',
      dramatic: 'contrast-125 brightness-95',
      cinematic: 'contrast-110 brightness-105',
    }
    return filterClasses[selectedFilter] || ''
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700 sticky top-0 z-40">
        <div className="px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 " onClick={() => router.push('/')}>
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Artistcase</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/profile')}
                className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
              >
                Case
              </button>
              <button
                onClick={() => router.push('/livestream')}
                className="px-4 py-2 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
                Live
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
              >
                Feed
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="px-4 py-4">
        {/* Post Type Selector */}
        <div className="mb-4 flex gap-2 bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-2">
          <button
            onClick={() => setPostType('video')}
            className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all ${
              postType === 'video'
                ? 'bg-purple-600 text-white'
                : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
            }`}
          >
            Video Post
          </button>
          <button
            onClick={() => setPostType('lyrics')}
            className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all ${
              postType === 'lyrics'
                ? 'bg-purple-600 text-white'
                : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
            }`}
          >
            Lyrics Post
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {/* Preview Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-white text-xl font-bold">Preview</h2>
              {/* Artistcase Logo - Mobile */}
              <div>
                <Logo size={40} />
              </div>
            </div>
            {postType === 'video' ? (
              <>
                <div className="relative bg-black rounded-lg overflow-hidden aspect-[9/16] flex items-center justify-center">
                  {mediaPreview ? (
                    <>
                      {mediaType === 'video' ? (
                        <video
                          ref={videoRef}
                          src={mediaPreview}
                          className={`w-full h-full object-cover ${getFilterClass()}`}
                          controls
                          loop
                        />
                      ) : (
                        <img
                          src={mediaPreview}
                          alt="Preview"
                          className={`w-full h-full object-cover ${getFilterClass()}`}
                        />
                      )}
                      {/* Logo Watermark - Prominent on mobile */}
                      <div className="absolute top-4 right-4 z-10">
                        <Logo size={48} className="opacity-90" />
                      </div>
                      {/* Logo also in center bottom for mobile prominence */}
                      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-10">
                        <div className="bg-black bg-opacity-50 rounded-full p-2">
                          <Logo size={40} />
                        </div>
                      </div>
                      {/* Location Display */}
                      {location && (
                        <div className="absolute bottom-4 left-4 bg-green-600 bg-opacity-90 text-white px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="max-w-[200px] truncate">{location}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center text-gray-400">
                      <svg
                        className="w-16 h-16 mx-auto mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                      <p>No media selected</p>
                    </div>
                  )}
                  <canvas ref={canvasRef} className="hidden" />
                </div>

                {/* File Input */}
                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*,image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 px-4 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                    >
                      {selectedFile ? 'Change Media' : 'Select Media'}
                    </button>
                    {mediaPreview && mediaType && (
                      <button
                        onClick={() => setShowEditor(true)}
                        className="px-4 py-3 bg-gradient-to-r from-pink-600 to-purple-600 active:from-pink-700 active:to-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="relative bg-gradient-to-br from-purple-900 to-indigo-900 rounded-lg overflow-hidden aspect-[9/16] flex items-center justify-center border border-purple-700">
                  {selectedLyrics ? (
                    <div className="w-full h-full p-6 flex flex-col">
                      {/* Logo Watermark */}
                      <div className="absolute top-4 right-4">
                        <Logo size={32} />
                      </div>
                      
                      {/* Song Info */}
                      {selectedSongInfo && (
                        <div className="mb-4">
                          <h3 className="text-white font-bold text-lg">{selectedSongInfo.title}</h3>
                          <p className="text-purple-200 text-sm">{selectedSongInfo.artist}</p>
                        </div>
                      )}

                      {/* Lyrics */}
                      <div className="flex-1 overflow-y-auto">
                        <pre className="text-white text-sm whitespace-pre-wrap font-sans leading-relaxed">
                          {selectedLyrics}
                        </pre>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-400">
                      <svg
                        className="w-16 h-16 mx-auto mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <p>No lyrics selected</p>
                      <p className="text-sm mt-2">Search and select lyrics below</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Editing Options */}
          <div className="space-y-4">
            <h2 className="text-white text-xl font-bold">
              {postType === 'video' ? 'Edit Your Media' : 'Create Lyrics Post'}
            </h2>
            
            {postType === 'video' ? (
              <>
                {!showEditor && (
                  <>
                    {/* Quick Filters */}
                    <FilterSelector
                      selectedFilter={selectedFilter}
                      onFilterChange={setSelectedFilter}
                    />

                    {/* Playlist Manager */}
                    <div className="flex justify-end">
                      <PlaylistManager />
                    </div>

                    {/* Music - Tag Songs on Your Post */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-white font-semibold">Tag Songs on Your Post</h3>
                        <div className="flex items-center gap-2">
                          {selectedMusic && (
                            <button
                              onClick={() => router.push('/playlist')}
                              className="px-3 py-1 bg-purple-600 active:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                            >
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                              </svg>
                              Add to Playlist
                            </button>
                          )}
                        </div>
                      </div>
                      <MusicSelector
                        selectedMusic={selectedMusic}
                        onMusicChange={setSelectedMusic}
                      />
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-white font-semibold mb-2 text-sm">Location (Optional)</label>
                      <div className="flex flex-col gap-2 mb-2">
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Enter location or use current location"
                          className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <button
                          onClick={getCurrentLocation}
                          className="px-4 py-2 bg-green-600 active:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                          title="Use current location"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Current
                        </button>
                        {location && (
                          <button
                            onClick={() => setLocation('')}
                            className="px-4 py-2 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors"
                            title="Clear location"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                      {location && (
                        <div className="flex items-center gap-2 bg-green-600 bg-opacity-30 text-white px-3 py-2 rounded-lg text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{location}</span>
                        </div>
                      )}
                    </div>

                    {/* Caption Field */}
                    <div>
                      <label className="block text-white font-semibold mb-2">
                        Caption
                      </label>
                      <textarea
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="Write a caption for your post..."
                        maxLength={500}
                        rows={3}
                        className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                      />
                      <p className="text-gray-400 text-xs mt-1 text-right">
                        {caption.length}/500
                      </p>
                    </div>
                  </>
                )}
              </>
            ) : (
              <>
                {/* Lyrics Post Component */}
                <LyricsPost
                  onLyricsSelect={(lyrics, songInfo) => {
                    setSelectedLyrics(lyrics)
                    setSelectedSongInfo(songInfo)
                  }}
                />
              </>
            )}

            {/* Upload Button */}
            <div className="pt-4">
              {isUploading ? (
                <div className="space-y-2">
                  <div className="w-full bg-white bg-opacity-10 rounded-full h-2.5">
                    <div
                      className="bg-purple-600 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-white text-sm text-center">
                    Uploading... {uploadProgress}%
                  </p>
                </div>
              ) : (
                <button
                  onClick={handleUpload}
                  disabled={postType === 'video' ? !selectedFile : !selectedLyrics}
                  className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-700 active:from-purple-700 active:to-purple-800 text-white rounded-lg font-bold text-lg transition-all disabled:opacity-50 disabled:"
                >
                  {postType === 'video' ? 'Post Media to Artistcase' : 'Post Lyrics to Artistcase'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Media Editor Modal */}
      {showEditor && mediaPreview && mediaType && (
        <MediaEditor
          mediaUrl={mediaPreview}
          mediaType={mediaType}
          onEditComplete={(editedUrl) => {
            setMediaPreview(editedUrl)
            setShowEditor(false)
          }}
          onClose={() => setShowEditor(false)}
        />
      )}
    </div>
  )
}
