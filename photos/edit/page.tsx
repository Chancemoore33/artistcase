'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Logo from '@/components/Logo'
import { isMobile } from '@/utils/performance'
import { logger } from '@/utils/logger'
import { createNotification } from '@/utils/notifications'
import { saveWithRetry } from '@/utils/storageCleanup'

// Lazy load heavy components
const MediaEditor = dynamic(() => import('@/components/MediaEditor'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <div className="text-white">Loading editor...</div>
    </div>
  ),
})

const FilterSelector = dynamic(() => import('@/components/FilterSelector'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-purple-600 bg-opacity-20 h-32 rounded-lg" />,
})

export default function PhotoEditPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment')
  const [showEditor, setShowEditor] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [caption, setCaption] = useState<string>('')
  const [location, setLocation] = useState<string>('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  // Mobile-optimized camera constraints
  const cameraConstraints = useMemo(() => {
    const mobile = isMobile()
    return {
      video: {
        facingMode: facingMode,
        width: mobile ? { ideal: 1920, max: 3840 } : { ideal: 1920 },
        height: mobile ? { ideal: 2560, max: 5120 } : { ideal: 2560 },
        aspectRatio: mobile ? { ideal: 3 / 4 } : undefined,
      },
    }
  }, [facingMode])

  // Cleanup function - memory management
  useEffect(() => {
    return () => {
      // Stop camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }
      // Revoke object URLs to prevent memory leaks
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = null
      }
      if (preview) {
        URL.revokeObjectURL(preview)
      }
    }
  }, [preview])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsCameraActive(false)
  }, [])

  const startCamera = useCallback(async () => {
    try {
      stopCamera()
      const stream = await navigator.mediaDevices.getUserMedia(cameraConstraints)

      streamRef.current = stream
      setIsCameraActive(true)

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (error) {
      logger.error('Error accessing camera:', error)
      createNotification('Could not access camera. Please check permissions.', 'error')
    }
  }, [cameraConstraints, stopCamera])

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    if (!ctx) return

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth || 1920
    canvas.height = video.videoHeight || 2560

    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Convert canvas to blob and create file
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `photo-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        })

        // Cleanup old preview URL
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current)
        }
        if (preview) {
          URL.revokeObjectURL(preview)
        }

        const url = URL.createObjectURL(blob)
        previewUrlRef.current = url

        setSelectedFile(file)
        setPreview(url)
        stopCamera()
        createNotification('Photo captured!', 'success')
      }
    }, 'image/jpeg', 0.95)
  }, [preview, stopCamera])

  const toggleCamera = useCallback(() => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'))
  }, [])

  // Restart camera when facing mode changes
  useEffect(() => {
    if (isCameraActive) {
      const restart = async () => {
        await startCamera()
      }
      restart()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      // Cleanup old preview URL
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
      if (preview) {
        URL.revokeObjectURL(preview)
      }

      const url = URL.createObjectURL(file)
      previewUrlRef.current = url
      setSelectedFile(file)
      setPreview(url)
    } else if (file) {
      createNotification('Please select an image file', 'error')
    }
  }, [preview])

  const handleCameraCapture = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      // Cleanup old preview URL
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
      if (preview) {
        URL.revokeObjectURL(preview)
      }

      const url = URL.createObjectURL(file)
      previewUrlRef.current = url
      setSelectedFile(file)
      setPreview(url)
    }
  }, [preview])

  const addTag = useCallback(() => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags((prev) => [...prev, tagInput.trim()])
      setTagInput('')
    }
  }, [tagInput, tags])

  const removeTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag))
  }, [])

  const getCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            )
            const data = await response.json()
            setLocation(data.display_name || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
          } catch (error) {
            logger.error('Error getting location:', error)
            setLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
          }
        },
        (error) => {
          logger.error('Geolocation error:', error)
          createNotification('Could not get your location. Please enter it manually.', 'warning')
        },
        { timeout: 10000, maximumAge: 60000 }
      )
    } else {
      createNotification('Geolocation is not supported. Please enter location manually.', 'warning')
    }
  }, [])

  const handlePublish = useCallback(async () => {
    if (!selectedFile || !preview) {
      createNotification('Please select or capture a photo first.', 'error')
      return
    }

    setIsUploading(true)

    try {
      // Prepare post data
      const postId = `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const currentUser = 'currentuser' // In real app, get from auth
      const currentUserDisplayName = 'You' // In real app, get from auth
      const currentUserAvatar = '👤' // In real app, get from auth

      const postData = {
        id: postId,
        src: preview,
        thumbnail: preview,
        username: currentUser,
        displayName: currentUserDisplayName,
        avatar: currentUserAvatar,
        likes: 0,
        comments: 0,
        shares: 0,
        swipes: 0,
        type: 'photo',
        location: location || null,
        filter: selectedFilter !== 'none' ? selectedFilter : null,
        uploadedAt: Date.now(),
        hasArtistcaseLogo: true,
        caption: caption.trim() || null,
        tags: tags.length > 0 ? tags : null,
      }

      // Save to localStorage
      const postsKey = 'artistcase-user-posts'
      const existingPosts = localStorage.getItem(postsKey)
      const posts = existingPosts ? JSON.parse(existingPosts) : []

      const success = saveWithRetry(postsKey, [postData, ...posts])
      
      if (!success) {
        createNotification('Failed to save photo. Storage may be full.', 'error')
        setIsUploading(false)
        return
      }

      // Dispatch event for feed update
      window.dispatchEvent(new Event('storage'))
      window.dispatchEvent(new CustomEvent('new-post-uploaded', { detail: postData }))

      createNotification('Photo published successfully!', 'success')
      router.push('/')
    } catch (error) {
      logger.error('Failed to publish photo:', error)
      createNotification('Failed to publish photo. Please try again.', 'error')
    } finally {
      setIsUploading(false)
    }
  }, [selectedFile, preview, location, selectedFilter, caption, tags, router])

  const getFilterStyle = useCallback((filter: string): string => {
    const filters: { [key: string]: string } = {
      none: 'none',
      vintage: 'sepia(0.5) contrast(1.2) brightness(0.9)',
      bw: 'grayscale(100%)',
      sepia: 'sepia(100%)',
      cool: 'hue-rotate(180deg) saturate(1.2)',
      warm: 'hue-rotate(-30deg) saturate(1.3) brightness(1.1)',
      dramatic: 'contrast(1.5) saturate(1.2) brightness(0.8)',
      cinematic: 'contrast(1.3) saturate(1.1) brightness(0.95)',
    }
    return filters[filter] || 'none'
  }, [])

  const filterStyle = useMemo(() => getFilterStyle(selectedFilter), [selectedFilter, getFilterStyle])

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700 sticky top-0 z-40">
        <div className="w-full mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 " onClick={() => router.push('/')}>
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Edit Photo</span>
            </div>
            <button
              onClick={() => {
                stopCamera()
                router.push('/')
              }}
              className="px-4 py-2 min-h-[44px] bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors touch-manipulation"
            >
              Cancel
            </button>
          </div>
        </div>
      </nav>

      <div className="w-full mx-auto px-4 py-8">
        <div className="flex flex-col gap-8">
          {/* Photo Source Selection */}
          {!preview && !isCameraActive && (
            <div className="space-y-4">
              <h2 className="text-white text-2xl font-bold">Choose Photo Source</h2>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Camera Option */}
                <button
                  onClick={startCamera}
                  className="px-6 py-12 min-h-[200px] bg-gradient-to-br from-pink-600 to-purple-600 active:from-pink-800 active:to-purple-800 text-white rounded-lg font-bold text-lg transition-all flex flex-col items-center justify-center gap-4 touch-manipulation"
                  aria-label="Take Photo with Camera"
                >
                  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Take Photo</span>
                </button>

                {/* Upload Option */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-12 min-h-[200px] bg-gradient-to-br from-blue-600 to-indigo-600 active:from-blue-800 active:to-indigo-800 text-white rounded-lg font-bold text-lg transition-all flex flex-col items-center justify-center gap-4 touch-manipulation"
                  aria-label="Upload Photo from Device"
                >
                  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Upload Photo</span>
                </button>
              </div>

              {/* Hidden file inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleCameraCapture}
                className="hidden"
              />
            </div>
          )}

          {/* Camera View */}
          {isCameraActive && !preview && (
            <div className="space-y-4">
              <h2 className="text-white text-2xl font-bold">Camera</h2>
              
              <div className="relative bg-black rounded-lg overflow-hidden aspect-[3/4] flex items-center justify-center">
                <div className="relative w-full h-full">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Camera Controls Overlay */}
                  <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4">
                    <button
                      onClick={toggleCamera}
                      className="p-3 min-w-[44px] min-h-[44px] bg-white bg-opacity-20 active:bg-opacity-40 rounded-full text-white transition-colors touch-manipulation"
                      title="Flip Camera"
                      aria-label="Flip Camera"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                    <button
                      onClick={capturePhoto}
                      className="w-20 h-20 min-w-[80px] min-h-[80px] bg-white active:bg-gray-200 rounded-full border-4 border-purple-600 flex items-center justify-center transition-colors touch-manipulation"
                      title="Capture Photo"
                      aria-label="Capture Photo"
                    >
                      <div className="w-16 h-16 bg-purple-600 rounded-full"></div>
                    </button>
                    <button
                      onClick={stopCamera}
                      className="p-3 min-w-[44px] min-h-[44px] bg-white bg-opacity-20 active:bg-opacity-40 rounded-full text-white transition-colors touch-manipulation"
                      title="Close Camera"
                      aria-label="Close Camera"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Photo Preview and Editing */}
          {preview && (
            <>
              {/* Preview Section */}
              <div className="space-y-4">
                <h2 className="text-white text-2xl font-bold">Preview</h2>

                <div className="relative bg-black rounded-lg overflow-hidden aspect-[3/4] flex items-center justify-center">
                  <img
                    src={preview}
                    alt="Photo preview"
                    className="w-full h-full object-cover"
                    style={{ filter: filterStyle }}
                  />
                  
                  {/* Logo Watermark */}
                  <div className="absolute top-4 left-4">
                    <Logo size={24} />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 px-4 py-3 min-h-[44px] bg-purple-600 active:bg-purple-800 text-white rounded-lg font-medium transition-colors touch-manipulation"
                    aria-label="Change Photo"
                  >
                    Change Photo
                  </button>
                  <button
                    onClick={() => setShowEditor(true)}
                    className="flex-1 px-4 py-3 min-h-[44px] bg-pink-600 active:bg-pink-800 text-white rounded-lg font-medium transition-colors touch-manipulation"
                    aria-label="Advanced Edit"
                  >
                    Advanced Edit
                  </button>
                </div>
              </div>

              {/* Quick Filters */}
              <div className="space-y-4">
                <h2 className="text-white text-2xl font-bold">Quick Filters</h2>
                <FilterSelector
                  selectedFilter={selectedFilter}
                  onFilterChange={setSelectedFilter}
                />
              </div>

              {/* Photo Details */}
              <div className="space-y-6">
                <h2 className="text-white text-2xl font-bold">Add Details</h2>

                {/* Caption */}
                <div>
                  <label className="block text-white font-semibold mb-3">Caption</label>
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Write a caption..."
                    className="w-full px-4 py-3 min-h-[100px] bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    maxLength={500}
                  />
                  <div className="text-right text-gray-400 text-sm mt-1">
                    {caption.length}/500
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-white font-semibold mb-3">Tags</label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addTag()}
                      placeholder="Add a tag (e.g., art, creative)"
                      className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      onClick={addTag}
                      className="px-4 py-2 min-w-[60px] min-h-[44px] bg-purple-600 active:bg-purple-800 text-white rounded-lg font-medium transition-colors touch-manipulation"
                      aria-label="Add Tag"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <div
                        key={tag}
                        className="flex items-center gap-2 bg-purple-600 bg-opacity-50 text-white px-3 py-1 rounded-full text-sm"
                      >
                        <span>#{tag}</span>
                        <button
                          onClick={() => removeTag(tag)}
                          className="active:text-red-300 transition-colors min-h-[44px] min-w-[44px] touch-manipulation"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-white font-semibold mb-3">Location (Optional)</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Enter location or use current location"
                      className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      onClick={getCurrentLocation}
                      className="px-4 py-2 min-h-[44px] bg-green-600 active:bg-green-800 text-white rounded-lg font-medium transition-colors flex items-center gap-2 touch-manipulation"
                      title="Use current location"
                      aria-label="Use Current Location"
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
                        className="px-4 py-2 min-w-[44px] min-h-[44px] bg-red-600 active:bg-red-800 text-white rounded-lg font-medium transition-colors touch-manipulation"
                        title="Clear location"
                        aria-label="Clear Location"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {/* Publish Button */}
                <button
                  onClick={handlePublish}
                  disabled={!selectedFile || isUploading}
                  className="w-full px-6 py-4 min-h-[52px] bg-gradient-to-r from-purple-600 to-purple-700 active:from-purple-800 active:to-purple-900 text-white rounded-lg font-bold text-lg transition-all disabled:opacity-50 touch-manipulation"
                  aria-label="Publish Photo"
                >
                  {isUploading ? 'Publishing...' : 'Publish Photo'}
                </button>
              </div>
            </>
          )}

          {/* Hidden canvas for photo capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>

      {/* Media Editor Modal */}
      {showEditor && preview && (
        <MediaEditor
          mediaUrl={preview}
          mediaType="image"
          onEditComplete={(editedUrl) => {
            // Cleanup old preview URL
            if (previewUrlRef.current) {
              URL.revokeObjectURL(previewUrlRef.current)
            }
            if (preview) {
              URL.revokeObjectURL(preview)
            }
            
            // Create new file from edited URL
            fetch(editedUrl)
              .then((res) => res.blob())
              .then((blob) => {
                const file = new File([blob], `edited-photo-${Date.now()}.png`, {
                  type: 'image/png',
                })
                setSelectedFile(file)
                setPreview(editedUrl)
                previewUrlRef.current = editedUrl
                setShowEditor(false)
              })
              .catch((error) => {
                logger.error('Error processing edited photo:', error)
                createNotification('Error processing edited photo', 'error')
              })
          }}
          onClose={() => setShowEditor(false)}
        />
      )}
    </div>
  )
}
