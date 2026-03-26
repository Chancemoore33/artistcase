'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Logo from '@/components/Logo'
import FilterSelector from '@/components/FilterSelector'
import MusicSelector from '@/components/MusicSelector'
import { logger } from '@/utils/logger'
import { createNotification } from '@/utils/notifications'
import { freeUpStorageSpace, saveWithRetry } from '@/utils/storageCleanup'

// Lazy load heavy MediaEditor component
const MediaEditor = dynamic(() => import('@/components/MediaEditor'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <div className="text-white">Loading editor...</div>
    </div>
  ),
})

export default function ReelCreatePage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [mediaPreview, setMediaPreview] = useState<string | null>(null)
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null)
  const [showEditor, setShowEditor] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [selectedMusic, setSelectedMusic] = useState<string | null>(null)
  const [caption, setCaption] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (mediaPreview) {
        URL.revokeObjectURL(mediaPreview)
      }
    }
  }, [mediaPreview])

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

  const handleUpload = async () => {
    if (!selectedFile || !mediaPreview) return
    
    setIsUploading(true)
    setUploadProgress(0)
    
    // Create video preview URL if available
    let videoSrc = mediaPreview
    let thumbnail = ''
    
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
    
    // Prepare post data
    const postId = `reel-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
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
      type: 'video',
      music: selectedMusic || null,
      filter: selectedFilter,
      uploadedAt: Date.now(),
      hasArtistcaseLogo: true,
      caption: caption.trim() || null,
      isReel: true, // Mark as reel
    }
    
    // Save to localStorage for feed display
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
            logger.error('Failed to save reel after freeing space')
            createNotification('Storage full. Free up space on your device and try again.', 'error')
            return
          }
        }
        
        // Dispatch event to notify feed
        window.dispatchEvent(new CustomEvent('new-post-uploaded', { detail: { post: postData } }))
      } catch (error: any) {
        logger.error('Failed to save reel to feed:', error)
        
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
            createNotification('Storage full. Free up space on your device and try again.', 'error')
          }
        } catch (finalError) {
          logger.error('Failed to save reel after final attempt:', finalError)
          createNotification('Storage full. Free up space on your device and try again.', 'error')
        }
      }
    }
    
    saveToFeed()
    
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
    
    // Simulate processing
    setTimeout(() => {
      clearInterval(interval)
      setUploadProgress(100)
      setTimeout(() => {
        setIsUploading(false)
        createNotification('Reel posted successfully!', 'success')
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
            <button
              onClick={() => router.push('/')}
              className="w-9 h-9 flex items-center justify-center text-white active:text-gray-300 transition-colors"
              aria-label="Back"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h1 className="text-white text-lg font-bold">Create Reel</h1>
            <div className="w-9" /> {/* Spacer */}
          </div>
        </div>
      </nav>

      <div className="px-4 py-4">
        {/* Preview Section */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white text-xl font-bold">Preview</h2>
            <Logo size={40} />
          </div>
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
                    playsInline
                  />
                ) : (
                  <img
                    src={mediaPreview}
                    alt="Preview"
                    className={`w-full h-full object-cover ${getFilterClass()}`}
                  />
                )}
                {/* Logo Watermark */}
                <div className="absolute top-4 right-4 z-10">
                  <Logo size={48} className="opacity-90" />
                </div>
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
                className="flex-1 px-4 py-3 min-h-[44px] bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors touch-manipulation"
              >
                {selectedFile ? 'Change Media' : 'Select Media'}
              </button>
              {mediaPreview && mediaType && (
                <button
                  onClick={() => setShowEditor(true)}
                  className="px-4 py-3 min-h-[44px] bg-gradient-to-r from-pink-600 to-purple-600 active:from-pink-700 active:to-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 touch-manipulation"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Editing Options */}
        {mediaPreview && (
          <div className="space-y-4">
            <h2 className="text-white text-xl font-bold">Edit Your Reel</h2>
            
            {!showEditor && (
              <>
                {/* Quick Filters */}
                <FilterSelector
                  selectedFilter={selectedFilter}
                  onFilterChange={setSelectedFilter}
                />

                {/* Music - Tag Songs on Your Reel */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold">Tag Songs on Your Reel</h3>
                  </div>
                  <MusicSelector
                    selectedMusic={selectedMusic}
                    onMusicChange={setSelectedMusic}
                  />
                </div>

                {/* Caption Field */}
                <div>
                  <label className="block text-white font-semibold mb-2">
                    Caption
                  </label>
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Write a caption for your reel..."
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
          </div>
        )}

        {/* Upload Button */}
        {mediaPreview && (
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
                disabled={!selectedFile}
                className="w-full px-6 py-4 min-h-[52px] bg-gradient-to-r from-purple-600 to-purple-700 active:from-purple-700 active:to-purple-800 text-white rounded-lg font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
              >
                Post Reel to Feed
              </button>
            )}
          </div>
        )}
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
