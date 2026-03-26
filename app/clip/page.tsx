'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'
import { logger } from '@/utils/logger'
import { createNotification } from '@/utils/notifications'
import { saveWithRetry } from '@/utils/storageCleanup'

export default function ClipPage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [clipSource, setClipSource] = useState<'video' | 'livestream' | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)
  const [selectedLivestream, setSelectedLivestream] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [clipStartTime, setClipStartTime] = useState(0)
  const [clipEndTime, setClipEndTime] = useState(30)
  const [videoDuration, setVideoDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [caption, setCaption] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [saveToProfile, setSaveToProfile] = useState(false)
  const [autoClipEnabled, setAutoClipEnabled] = useState(false)
  const [autoClipInterval, setAutoClipInterval] = useState(30) // Auto-clip every 30 seconds
  const autoClipIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const [showUploadOptions, setShowUploadOptions] = useState(false)

  // Load available videos and livestreams
  const [availableVideos, setAvailableVideos] = useState<any[]>([])
  const [availableLivestreams, setAvailableLivestreams] = useState<any[]>([])

  useEffect(() => {
    // Load videos from localStorage
    try {
      const videosStr = localStorage.getItem('artistcase-user-posts')
      if (videosStr) {
        const videos = JSON.parse(videosStr)
        const videoPosts = videos.filter((post: any) => post.type === 'video' || post.type === 'photo')
        setAvailableVideos(videoPosts)
      }
    } catch (e) {
      logger.error('Failed to load videos:', e)
    }

    // Load saved livestreams
    try {
      const streamsStr = localStorage.getItem('artistcase-saved-streams')
      if (streamsStr) {
        const streams = JSON.parse(streamsStr)
        setAvailableLivestreams(streams)
      }
    } catch (e) {
      logger.error('Failed to load livestreams:', e)
    }
  }, [])

  // Handle video selection
  const handleVideoSelect = useCallback((video: any) => {
    setSelectedVideo(video.src || video.thumbnail)
    setClipSource('video')
    setClipStartTime(0)
    setClipEndTime(Math.min(30, videoDuration || 30))
  }, [videoDuration])

  // Handle livestream selection
  const handleLivestreamSelect = useCallback((stream: any) => {
    setSelectedLivestream(stream.streamUrl)
    setClipSource('livestream')
    setClipStartTime(0)
    setClipEndTime(30)
  }, [])

  // Load video metadata
  useEffect(() => {
    if (videoRef.current && (selectedVideo || selectedLivestream)) {
      const video = videoRef.current
      video.onloadedmetadata = () => {
        setVideoDuration(video.duration)
        setClipEndTime(Math.min(30, video.duration))
      }
    }
  }, [selectedVideo, selectedLivestream])

  // Update current time
  useEffect(() => {
    if (videoRef.current && isPlaying) {
      const video = videoRef.current
      const updateTime = () => setCurrentTime(video.currentTime)
      video.addEventListener('timeupdate', updateTime)
      return () => video.removeEventListener('timeupdate', updateTime)
    }
  }, [isPlaying, selectedVideo, selectedLivestream])

  const handlePlayPause = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }, [isPlaying])

  const handleSeek = useCallback((time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time
      setCurrentTime(time)
    }
  }, [])

  // Start clipping from video using MediaRecorder
  const startClippingFromVideo = useCallback(async () => {
    if (!videoRef.current || !selectedVideo) return

    try {
      const video = videoRef.current
      
      // Seek to start time
      video.currentTime = clipStartTime
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked)
          resolve()
        }
        video.addEventListener('seeked', onSeeked)
      })

      // Use MediaRecorder with canvas stream
      const canvas = canvasRef.current
      if (!canvas) return

      canvas.width = video.videoWidth || 1080
      canvas.height = video.videoHeight || 1920
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Create stream from canvas
      const stream = canvas.captureStream(30) // 30 fps
      streamRef.current = stream

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8,opus',
        videoBitsPerSecond: 2500000, // 2.5 Mbps for mobile
      })

      const chunks: BlobPart[] = []
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'video/webm' })
        setRecordedBlob(blob)
        setIsRecording(false)
        
        // If auto-clip is enabled, automatically upload and save
        if (autoClipEnabled) {
          await handleAutoClipUpload(blob)
        } else {
          createNotification({
            type: 'message',
            username: 'currentuser',
            displayName: 'You',
            avatar: '👤',
            message: 'Clip created successfully!',
          })
        }
      }

      setIsRecording(true)
      mediaRecorder.start(100) // Collect data every 100ms

      // Draw video frames to canvas
      const duration = clipEndTime - clipStartTime
      const startTime = Date.now()
      
      let animationFrameId: number
      const drawFrame = () => {
        if (!videoRef.current || mediaRecorder.state === 'inactive') {
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId)
          }
          return
        }

        const elapsed = (Date.now() - startTime) / 1000
        if (elapsed >= duration) {
          mediaRecorder.stop()
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId)
          }
          return
        }

        if (videoRef.current) {
          videoRef.current.currentTime = clipStartTime + elapsed
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
        }
        
        animationFrameId = requestAnimationFrame(drawFrame)
      }

      // Wait for video to be ready
      await new Promise<void>((resolve) => {
        const onCanPlay = () => {
          video.removeEventListener('canplay', onCanPlay)
          resolve()
        }
        video.addEventListener('canplay', onCanPlay)
        video.load()
      })

      drawFrame()

      // Auto-stop after duration
      setTimeout(() => {
        if (mediaRecorder.state !== 'inactive') {
          mediaRecorder.stop()
        }
      }, duration * 1000 + 500) // Add 500ms buffer
    } catch (error) {
      logger.error('Failed to start clipping:', error)
      createNotification({
        type: 'message',
        username: 'currentuser',
        displayName: 'You',
        avatar: '👤',
        message: 'Failed to create clip. Please try again.',
      })
      setIsRecording(false)
    }
  }, [selectedVideo, clipStartTime, clipEndTime])

  // Start clipping from livestream (using MediaRecorder)
  const startClippingFromLivestream = useCallback(async () => {
    if (!selectedLivestream) return

    try {
      // For livestream, we'll use a different approach
      // Since we can't access the live stream directly, we'll use the video element
      if (videoRef.current) {
        const video = videoRef.current
        
        // Try to get stream from video element if available
        const captureStream = (video as any).captureStream as undefined | ((fps?: number) => MediaStream)
        if (captureStream) {
          const stream = captureStream.call(video, 30) // 30 fps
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

          mediaRecorder.onstop = async () => {
            const blob = new Blob(chunks, { type: 'video/webm' })
            setRecordedBlob(blob)
            setIsRecording(false)
            
            // If auto-clip is enabled, automatically upload and save
            if (autoClipEnabled) {
              await handleAutoClipUpload(blob)
            } else {
              createNotification({
                type: 'message',
                username: 'currentuser',
                displayName: 'You',
                avatar: '👤',
                message: 'Clip created successfully!',
              })
              // Show upload options modal
              setShowUploadOptions(true)
            }
          }

          mediaRecorder.start()
          mediaRecorderRef.current = mediaRecorder
          setIsRecording(true)

          // Auto-stop after clip duration
          setTimeout(() => {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
              mediaRecorderRef.current.stop()
            }
          }, clipEndTime * 1000)
        } else {
          // Fallback: use canvas method
          await startClippingFromVideo()
        }
      }
    } catch (error) {
      logger.error('Failed to start clipping from livestream:', error)
      createNotification({
        type: 'message',
        username: 'currentuser',
        displayName: 'You',
        avatar: '👤',
        message: 'Failed to create clip. Please try again.',
      })
      setIsRecording(false)
    }
  }, [selectedLivestream, clipEndTime, startClippingFromVideo])

  const stopClipping = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }, [])

  // Handle auto-clip upload
  const handleAutoClipUpload = useCallback(async (blob: Blob) => {
    try {
      const videoUrl = URL.createObjectURL(blob)
      const currentUser = 'currentuser'
      const currentUserDisplayName = 'You'
      const currentUserAvatar = '👤'

      const postData = {
        id: `autoclip_${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        src: videoUrl,
        thumbnail: videoUrl,
        username: currentUser,
        displayName: currentUserDisplayName,
        avatar: currentUserAvatar,
        type: 'video',
        caption: `Auto-clipped ${clipSource === 'livestream' ? 'livestream' : 'video'}`,
        likes: 0,
        comments: 0,
        shares: 0,
        swipes: 0,
        uploadedAt: Date.now(),
        hasArtistcaseLogo: true,
        isUserUpload: true,
        isClip: true,
        isAutoClip: true,
        clipSource: clipSource,
      }

      // Save to feed
      const feedKey = 'artistcase-user-posts'
      const saved = localStorage.getItem(feedKey)
      const posts = saved ? JSON.parse(saved) : []
      saveWithRetry(feedKey, [postData, ...posts])
      
      // Save to profile
      const clipsKey = 'artistcase-saved-clips'
      const savedClipsStr = localStorage.getItem(clipsKey)
      const savedClips = savedClipsStr ? JSON.parse(savedClipsStr) : []
      const clipEntry = {
        id: postData.id,
        src: videoUrl,
        thumbnail: videoUrl,
        caption: postData.caption,
        clipSource: clipSource,
        createdAt: new Date().toISOString(),
        savedAt: new Date().toISOString(),
        isAutoClip: true,
      }
      savedClips.unshift(clipEntry)
      saveWithRetry(clipsKey, savedClips.slice(0, 50))
      
      window.dispatchEvent(new Event('storage'))
      window.dispatchEvent(new CustomEvent('new-post-uploaded', { detail: postData }))
    } catch (error) {
      logger.error('Failed to auto-upload clip:', error)
    }
  }, [clipSource])

  const handleEditAndUploadToStories = useCallback(async () => {
    if (!recordedBlob) {
      createNotification({
        type: 'message',
        username: 'currentuser',
        displayName: 'You',
        avatar: '👤',
        message: 'Please create a clip first',
      })
      return
    }

    try {
      // Create a blob URL for the clip
      const clipUrl = URL.createObjectURL(recordedBlob)
      
      // Navigate to stories create page with the clip
      router.push(`/stories/create?clip=${encodeURIComponent(clipUrl)}&type=video`)
    } catch (error) {
      logger.error('Failed to prepare clip for stories:', error)
      createNotification({
        type: 'message',
        username: 'currentuser',
        displayName: 'You',
        avatar: '👤',
        message: 'Failed to prepare clip. Please try again.',
      })
    }
  }, [recordedBlob, router])

  const handleUpload = useCallback(async () => {
    if (!recordedBlob) {
      createNotification({
        type: 'message',
        username: 'currentuser',
        displayName: 'You',
        avatar: '👤',
        message: 'Please create a clip first',
      })
      return
    }

    setIsUploading(true)
    setShowUploadOptions(false)

    try {
      const videoUrl = URL.createObjectURL(recordedBlob)
      const currentUser = 'currentuser' // In real app, get from auth
      const currentUserDisplayName = 'You' // In real app, get from auth
      const currentUserAvatar = '👤' // In real app, get from auth

      const postData = {
        id: `clip_${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        src: videoUrl,
        thumbnail: videoUrl,
        username: currentUser,
        displayName: currentUserDisplayName,
        avatar: currentUserAvatar,
        type: 'video',
        caption: caption.trim() || `Clipped ${clipSource === 'livestream' ? 'livestream' : 'video'}`,
        likes: 0,
        comments: 0,
        shares: 0,
        swipes: 0,
        uploadedAt: Date.now(),
        hasArtistcaseLogo: true,
        isUserUpload: true,
        isClip: true,
        clipSource: clipSource,
      }

      // Save to localStorage
      const feedKey = 'artistcase-user-posts'
      const saved = localStorage.getItem(feedKey)
      const posts = saved ? JSON.parse(saved) : []

      const success = saveWithRetry(feedKey, [postData, ...posts])
      
      if (!success) {
        createNotification({
          type: 'message',
          username: 'currentuser',
          displayName: 'You',
          avatar: '👤',
          message: 'Failed to upload clip. Storage may be full.',
        })
        setIsUploading(false)
        return
      }

      // Save to profile if requested (or if auto-clip is enabled)
      if (saveToProfile || autoClipEnabled) {
        try {
          const clipsKey = 'artistcase-saved-clips'
          const savedClipsStr = localStorage.getItem(clipsKey)
          const savedClips = savedClipsStr ? JSON.parse(savedClipsStr) : []
          
          const clipEntry = {
            id: postData.id,
            src: videoUrl,
            thumbnail: videoUrl,
            caption: postData.caption || `Auto-clipped ${clipSource === 'livestream' ? 'livestream' : 'video'}`,
            clipSource: clipSource,
            createdAt: new Date().toISOString(),
            savedAt: new Date().toISOString(),
            isAutoClip: autoClipEnabled,
          }
          
          savedClips.unshift(clipEntry)
          const success = saveWithRetry(clipsKey, savedClips.slice(0, 50)) // Keep last 50 clips
          
          if (success && !autoClipEnabled) {
            createNotification({
              type: 'message',
              username: 'currentuser',
              displayName: 'You',
              avatar: '👤',
              message: 'Clip saved to profile!',
            })
          }
        } catch (error) {
          logger.error('Failed to save clip to profile:', error)
        }
      }

      // Dispatch event for feed update
      window.dispatchEvent(new Event('storage'))
      window.dispatchEvent(new CustomEvent('new-post-uploaded', { detail: postData }))

      createNotification({
        type: 'message',
        username: 'currentuser',
        displayName: 'You',
        avatar: '👤',
        message: 'Clip uploaded to feed!',
      })
      router.push('/')
    } catch (error) {
      logger.error('Failed to upload clip:', error)
      createNotification({
        type: 'message',
        username: 'currentuser',
        displayName: 'You',
        avatar: '👤',
        message: 'Failed to upload clip. Please try again.',
      })
    } finally {
      setIsUploading(false)
    }
  }, [recordedBlob, caption, clipSource, router])

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700 sticky top-0 z-40">
        <div className="w-full mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/')}>
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Clip Video/Livestream</span>
            </div>
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </nav>

      <div className="w-full mx-auto px-4 py-8">
        <div className="flex flex-col gap-8">
          {/* Source Selection */}
          {!clipSource && (
            <div className="space-y-4">
              <h2 className="text-white text-2xl font-bold">Select Source</h2>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Clip from Video */}
                <button
                  onClick={() => setClipSource('video')}
                  className="px-6 py-12 min-h-[200px] bg-gradient-to-br from-blue-600 to-indigo-600 active:from-blue-800 active:to-indigo-800 text-white rounded-lg font-bold text-lg transition-all flex flex-col items-center justify-center gap-4 touch-manipulation"
                  aria-label="Clip from Video"
                >
                  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Clip Video</span>
                </button>

                {/* Clip from Livestream */}
                <button
                  onClick={() => setClipSource('livestream')}
                  className="px-6 py-12 min-h-[200px] bg-gradient-to-br from-red-600 to-pink-600 active:from-red-800 active:to-pink-800 text-white rounded-lg font-bold text-lg transition-all flex flex-col items-center justify-center gap-4 touch-manipulation"
                  aria-label="Clip from Livestream"
                >
                  <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  <span>Clip Livestream</span>
                </button>
              </div>
            </div>
          )}

          {/* Video Selection */}
          {clipSource === 'video' && !selectedVideo && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-white text-2xl font-bold">Select Video to Clip</h2>
                <button
                  onClick={() => setClipSource(null)}
                  className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
                >
                  Back
                </button>
              </div>
              
              {availableVideos.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-300 mb-4">No videos available to clip</p>
                  <button
                    onClick={() => router.push('/upload?type=video')}
                    className="px-6 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                  >
                    Upload a Video
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {availableVideos.map((video) => (
                    <button
                      key={video.id}
                      onClick={() => handleVideoSelect(video)}
                      className="relative aspect-[9/16] bg-black rounded-lg overflow-hidden active:scale-95 transition-transform"
                    >
                      <img
                        src={video.thumbnail || video.src}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 active:bg-opacity-30 transition-colors flex items-center justify-center">
                        <svg className="w-12 h-12 text-white opacity-0 active:opacity-100" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Livestream Selection */}
          {clipSource === 'livestream' && !selectedLivestream && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-white text-2xl font-bold">Select Livestream to Clip</h2>
                <button
                  onClick={() => setClipSource(null)}
                  className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
                >
                  Back
                </button>
              </div>
              
              {availableLivestreams.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-300 mb-4">No saved livestreams available</p>
                  <button
                    onClick={() => router.push('/livestream')}
                    className="px-6 py-3 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors"
                  >
                    Go Live
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {availableLivestreams.map((stream) => (
                    <button
                      key={stream.id}
                      onClick={() => handleLivestreamSelect(stream)}
                      className="relative aspect-[9/16] bg-black rounded-lg overflow-hidden active:scale-95 transition-transform"
                    >
                      <img
                        src={stream.thumbnail || stream.streamUrl}
                        alt="Livestream thumbnail"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 active:bg-opacity-30 transition-colors flex items-center justify-center">
                        <svg className="w-12 h-12 text-white opacity-0 active:opacity-100" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="absolute top-2 left-2 bg-red-600 px-2 py-1 rounded text-white text-xs font-bold">
                        LIVE
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Video Preview and Clipping */}
          {(selectedVideo || selectedLivestream) && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-white text-2xl font-bold">Create Clip</h2>
                <button
                  onClick={() => {
                    setSelectedVideo(null)
                    setSelectedLivestream(null)
                    setRecordedBlob(null)
                    setIsRecording(false)
                  }}
                  className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
                >
                  Change Source
                </button>
              </div>

              {/* Video Preview */}
              <div className="relative bg-black rounded-lg overflow-hidden aspect-[9/16] flex items-center justify-center">
                <video
                  ref={videoRef}
                  src={selectedVideo || selectedLivestream || undefined}
                  className="w-full h-full object-cover"
                  playsInline
                  onLoadedMetadata={() => {
                    if (videoRef.current) {
                      setVideoDuration(videoRef.current.duration)
                      setClipEndTime(Math.min(30, videoRef.current.duration))
                    }
                  }}
                />
                
                {/* Play/Pause Overlay */}
                <div
                  className="absolute inset-0 flex items-center justify-center bg-transparent touch-manipulation"
                  onClick={handlePlayPause}
                >
                  {!isPlaying && (
                    <div className="w-20 h-20 min-w-[80px] min-h-[80px] bg-black bg-opacity-60 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <svg className="w-10 h-10 text-white ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Timeline */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                  <div className="mb-2">
                    <div 
                      className="w-full h-1 bg-white bg-opacity-30 rounded-full relative touch-manipulation"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        const clickX = e.clientX - rect.left
                        const percentage = clickX / rect.width
                        const time = percentage * videoDuration
                        handleSeek(time)
                      }}
                    >
                      <div 
                        className="h-full bg-purple-600 rounded-full transition-all"
                        style={{ width: `${(currentTime / videoDuration) * 100}%` }}
                      />
                      <div 
                        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-purple-600 rounded-full -translate-x-1/2"
                        style={{ left: `${(currentTime / videoDuration) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-white text-xs">
                    <span>{Math.floor(currentTime)}s</span>
                    <span>{Math.floor(videoDuration)}s</span>
                  </div>
                </div>
              </div>

              {/* Auto-Clip Toggle */}
              <div className="flex items-center gap-3 p-4 bg-white bg-opacity-10 rounded-lg mb-4">
                <input
                  type="checkbox"
                  id="autoClip"
                  checked={autoClipEnabled}
                  onChange={(e) => setAutoClipEnabled(e.target.checked)}
                  className="w-5 h-5 min-w-[20px] min-h-[20px] accent-purple-600"
                />
                <label htmlFor="autoClip" className="text-white font-medium flex-1">
                  Auto-Clip (Automatically create clips)
                </label>
              </div>

              {/* Auto-Clip Interval */}
              {autoClipEnabled && (
                <div className="mb-4">
                  <label className="block text-white text-sm font-medium mb-2">
                    Auto-Clip Interval (seconds)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="300"
                    value={autoClipInterval}
                    onChange={(e) => setAutoClipInterval(Math.max(10, Math.min(300, parseInt(e.target.value) || 30)))}
                    className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <p className="text-gray-400 text-xs mt-1">Clips will be created automatically every {autoClipInterval} seconds</p>
                </div>
              )}

              {/* Clip Duration Selection */}
              <div className="space-y-4">
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Start Time (seconds)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={videoDuration}
                    value={clipStartTime}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(videoDuration, parseFloat(e.target.value) || 0))
                      setClipStartTime(val)
                      if (val >= clipEndTime) {
                        setClipEndTime(Math.min(videoDuration, val + 1))
                      }
                    }}
                    className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    End Time (seconds)
                  </label>
                  <input
                    type="number"
                    min={clipStartTime}
                    max={videoDuration}
                    value={clipEndTime}
                    onChange={(e) => {
                      const val = Math.max(clipStartTime, Math.min(videoDuration, parseFloat(e.target.value) || clipStartTime))
                      setClipEndTime(val)
                    }}
                    className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="text-center text-gray-300 text-sm">
                  Clip Duration: {Math.floor(clipEndTime - clipStartTime)} seconds
                </div>
              </div>

              {/* Recording Status */}
              {isRecording && (
                <div className="flex items-center justify-center gap-2 text-red-400 bg-red-600 bg-opacity-20 px-4 py-3 rounded-lg">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">Recording clip...</span>
                </div>
              )}

              {/* Clip Preview */}
              {recordedBlob && !isRecording && (
                <div className="space-y-4">
                  <h3 className="text-white text-xl font-bold">Clip Preview</h3>
                  <video
                    src={URL.createObjectURL(recordedBlob)}
                    controls
                    className="w-full rounded-lg"
                    style={{ maxHeight: '400px' }}
                  />
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                {!isRecording ? (
                  <button
                    onClick={clipSource === 'livestream' ? startClippingFromLivestream : startClippingFromVideo}
                    className="flex-1 px-4 py-3 min-h-[44px] bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 touch-manipulation"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                    Create Clip
                  </button>
                ) : (
                  <button
                    onClick={stopClipping}
                    className="flex-1 px-4 py-3 min-h-[44px] bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 touch-manipulation"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                    </svg>
                    Stop Recording
                  </button>
                )}
              </div>

              {/* Caption */}
              {recordedBlob && (
                <div>
                  <label className="block text-white font-semibold mb-3">Caption (Optional)</label>
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Add a caption for your clip..."
                    className="w-full px-4 py-3 min-h-[100px] bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    maxLength={500}
                  />
                </div>
              )}

              {/* Save to Profile Option */}
              {recordedBlob && (
                <div className="flex items-center gap-3 p-4 bg-white bg-opacity-10 rounded-lg">
                  <input
                    type="checkbox"
                    id="saveToProfile"
                    checked={saveToProfile}
                    onChange={(e) => setSaveToProfile(e.target.checked)}
                    className="w-5 h-5 min-w-[20px] min-h-[20px] accent-purple-600"
                  />
                  <label htmlFor="saveToProfile" className="text-white font-medium flex-1">
                    Save to Profile "Case"
                  </label>
                </div>
              )}

              {/* Upload Options Button */}
              {recordedBlob && !showUploadOptions && (
                <button
                  onClick={() => setShowUploadOptions(true)}
                  className="w-full px-6 py-4 min-h-[52px] bg-gradient-to-r from-purple-600 to-purple-700 active:from-purple-800 active:to-purple-900 text-white rounded-lg font-bold text-lg transition-all touch-manipulation"
                >
                  Upload Options
                </button>
              )}
            </div>
          )}

          {/* Hidden canvas for video clipping */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>

      {/* Upload Options Modal */}
      {showUploadOptions && recordedBlob && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-60 z-50"
            onClick={() => setShowUploadOptions(false)}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
            <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-sm w-full border border-purple-700">
              {/* Header */}
              <div className="p-6 border-b border-purple-700">
                <h3 className="text-white text-xl font-bold">Upload Clip</h3>
                <p className="text-gray-400 text-sm mt-1">Choose where to upload your clip</p>
              </div>

              {/* Options */}
              <div className="p-6 space-y-3">
                <button
                  onClick={handleEditAndUploadToStories}
                  className="w-full px-6 py-4 min-h-[52px] bg-gradient-to-r from-pink-600 to-purple-600 active:from-pink-700 active:to-purple-700 text-white rounded-lg font-bold text-lg transition-all flex items-center justify-center gap-3 touch-manipulation"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Edit & Upload to Stories
                </button>

                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full px-6 py-4 min-h-[52px] bg-gradient-to-r from-purple-600 to-purple-700 active:from-purple-800 active:to-purple-900 text-white rounded-lg font-bold text-lg transition-all disabled:opacity-50 flex items-center justify-center gap-3 touch-manipulation"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  {isUploading ? 'Uploading...' : 'Upload to Timeline Feed'}
                </button>

                <button
                  onClick={() => setShowUploadOptions(false)}
                  className="w-full px-6 py-3 min-h-[44px] bg-gray-700 active:bg-gray-600 text-white rounded-lg font-medium transition-colors touch-manipulation"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
