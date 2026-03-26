'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import nextDynamic from 'next/dynamic'
import Logo from '@/components/Logo'
import { isMobile } from '@/utils/performance'
import { logger } from '@/utils/logger'
import { createNotification } from '@/utils/notifications'

// Avoid Next.js prerender/export errors from `useSearchParams()`.
export const dynamic = 'force-dynamic'

// Lazy load heavy components
const FilterSelector = nextDynamic(() => import('@/components/FilterSelector'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-purple-600 bg-opacity-20 h-32 rounded-lg" />,
})

const MusicSelector = nextDynamic(() => import('@/components/MusicSelector'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-purple-600 bg-opacity-20 h-64 rounded-lg" />,
})

export default function CreateStoryPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const previewVideoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [mentions, setMentions] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [mentionInput, setMentionInput] = useState('')
  const [location, setLocation] = useState<string>('')
  const [selectedMusic, setSelectedMusic] = useState<string | null>(null)
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [showEditOptions, setShowEditOptions] = useState(false)
  
  // Camera recording states
  const [isRecording, setIsRecording] = useState(false)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment')

  // Mobile-optimized camera constraints
  const cameraConstraints = useMemo(() => {
    const mobile = isMobile()
    return {
      video: { 
        facingMode: facingMode,
        width: mobile ? { ideal: 720, max: 1280 } : { ideal: 1280 },
        height: mobile ? { ideal: 1280, max: 1920 } : { ideal: 720 },
        aspectRatio: mobile ? { ideal: 9 / 16 } : undefined,
      },
      audio: true,
    }
  }, [facingMode])

  // Load clip from URL parameter if provided
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const clipUrl = params.get('clip')
      const clipType = params.get('type')

      if (clipUrl && clipType === 'video') {
        try {
          // Set the clip as preview and selected file
          setPreview(clipUrl)
          // Create a file-like object from the URL
          fetch(clipUrl)
            .then(res => res.blob())
            .then(blob => {
              const file = new File([blob], 'story-clip.webm', { type: 'video/webm' })
              setSelectedFile(file)
              setShowEditOptions(true)
            })
            .catch(error => {
              logger.error('Failed to load clip for story:', error)
              createNotification('Failed to load clip. Please try again.', 'error')
            })
        } catch (error) {
          logger.error('Failed to load clip for story:', error)
          createNotification('Failed to load clip. Please try again.', 'error')
        }
      }
    } catch {
      // no-op
    }
  }, [])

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

  // Recording timer - optimized for mobile
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => {
          // Auto-stop at 15 seconds for stories (Instagram style)
          if (prev >= 14) {
            stopRecording()
            return 15
          }
          return prev + 1
        })
      }, 1000)
    } else {
      setRecordingTime(0)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRecording])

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

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }, [])

  const startRecording = useCallback(async () => {
    if (!streamRef.current) {
      await startCamera()
    }

    if (!streamRef.current) {
      createNotification('Camera not available', 'error')
      return
    }

    try {
      // Try different mime types for better mobile compatibility
      const mimeTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4',
      ]
      
      let selectedMimeType = 'video/webm'
      for (const mimeType of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
          selectedMimeType = mimeType
          break
        }
      }

      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: selectedMimeType,
        videoBitsPerSecond: isMobile() ? 2500000 : 5000000, // Lower bitrate for mobile
      })

      const chunks: Blob[] = []
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: selectedMimeType.split(';')[0] })
        const file = new File([blob], `story-${Date.now()}.${selectedMimeType.includes('mp4') ? 'mp4' : 'webm'}`, { 
          type: blob.type 
        })
        
        // Cleanup old preview URL
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current)
        }
        
        const url = URL.createObjectURL(blob)
        previewUrlRef.current = url
        
        setSelectedFile(file)
        setPreview(url)
        setShowEditOptions(true) // Show edit options after recording
        stopCamera()
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start(1000) // Collect data every second for better mobile performance
      setIsRecording(true)
    } catch (error) {
      logger.error('Error starting recording:', error)
      createNotification('Error starting recording. Please try again.', 'error')
    }
  }, [startCamera, stopCamera, cameraConstraints])

  const toggleCamera = useCallback(() => {
    setFacingMode((prev) => prev === 'user' ? 'environment' : 'user')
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
    if (file) {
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
      setShowEditOptions(true) // Show edit options after selecting file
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

  const addMention = useCallback(() => {
    const mention = mentionInput.trim().replace('@', '')
    if (mention && !mentions.includes(mention)) {
      setMentions((prev) => [...prev, mention])
      setMentionInput('')
    }
  }, [mentionInput, mentions])

  const removeMention = useCallback((mention: string) => {
    setMentions((prev) => prev.filter((m) => m !== mention))
  }, [])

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

  // Apply filter to preview video
  useEffect(() => {
    if (previewVideoRef.current && preview) {
      previewVideoRef.current.style.filter = filterStyle
    }
  }, [selectedFilter, preview, filterStyle])

  const handlePublish = useCallback(() => {
    if (!selectedFile) return

    try {
      // Notify mentioned users
      if (mentions.length > 0 || tags.length > 0) {
        const { notifyMentionsAndTags } = require('@/utils/mentions')
        const storyId = `story-${Date.now()}`
        const currentUser = 'currentuser' // In real app, get from auth
        const mentionText = mentions.map(m => `@${m}`).join(' ')
        const tagText = tags.map(t => `#${t}`).join(' ')
        const combinedText = `${mentionText} ${tagText}`.trim()
        
        notifyMentionsAndTags(
          combinedText,
          currentUser,
          'You',
          '👤',
          storyId,
          'story'
        )
      }
      
      // Save story to localStorage
      const storiesKey = 'artistcase-stories'
      const existingStories = localStorage.getItem(storiesKey)
      const stories = existingStories ? JSON.parse(existingStories) : []

      // Get music info if selected
      let musicInfo = null
      if (selectedMusic) {
        const playlist = localStorage.getItem('artistcase-playlist')
        if (playlist) {
          const songs = JSON.parse(playlist)
          const song = songs.find((s: any) => s.id === selectedMusic)
          if (song) {
            musicInfo = { name: song.name, artist: song.artist }
          }
        }
      }

      const newStory = {
        id: `story-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        username: 'currentuser', // In real app, get from auth
        avatar: '👤',
        media: preview || selectedFile.name,
        type: selectedFile.type.startsWith('video/') ? 'video' as const : 'image' as const,
        timestamp: new Date(),
        tags: tags.length > 0 ? tags : undefined,
        mentions: mentions.length > 0 ? mentions : undefined,
        music: musicInfo,
        filter: selectedFilter !== 'none' ? selectedFilter : undefined,
      }

      stories.unshift(newStory)
      localStorage.setItem(storiesKey, JSON.stringify(stories))

      // Dispatch event to notify other components
      window.dispatchEvent(new CustomEvent('story-created', { detail: { story: newStory } }))

      createNotification('Story published!', 'success')
      router.push('/')
    } catch (error) {
      logger.error('Failed to publish story:', error)
      createNotification('Failed to publish story. Please try again.', 'error')
    }
  }, [selectedFile, preview, tags, mentions, selectedMusic, selectedFilter, router])

  const formatTime = useCallback((seconds: number) => {
    const secs = seconds % 60
    return `${secs.toString().padStart(2, '0')}s`
  }, [])

  return (
    <div className="fixed inset-0 bg-black overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-black bg-opacity-90 backdrop-blur-md border-b border-purple-700 sticky top-0 z-40">
        <div className="w-full mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={() => {
                stopCamera()
                router.push('/')
              }}
              className="w-9 h-9 flex items-center justify-center text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h1 className="text-white text-lg font-bold">Create Story</h1>
            <div className="w-9" /> {/* Spacer */}
          </div>
        </div>
      </nav>

      <div className="w-full mx-auto px-4 py-4 pb-20" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))' }}>
        {/* Camera View / Preview - Instagram Style */}
        <div className="relative bg-black rounded-lg overflow-hidden aspect-[9/16] flex items-center justify-center mb-4">
          {isCameraActive && !preview ? (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Recording Indicator */}
              {isRecording && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-red-600 px-4 py-2 rounded-full">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                  <span className="text-white font-bold text-sm">{formatTime(recordingTime)}</span>
                </div>
              )}
              {/* Camera Controls Overlay */}
              <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4">
                {!isRecording ? (
                  <>
                    <button
                      onClick={toggleCamera}
                      className="p-3 min-w-[44px] min-h-[44px] bg-white bg-opacity-20 active:bg-opacity-40 active:bg-opacity-30 rounded-full text-white transition-colors touch-manipulation"
                      title="Flip Camera"
                      aria-label="Flip Camera"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                    <button
                      onClick={startRecording}
                      className="w-16 h-16 min-w-[64px] min-h-[64px] bg-red-600 active:bg-red-800 active:bg-red-700 rounded-full border-4 border-white flex items-center justify-center transition-colors touch-manipulation"
                      title="Start Recording"
                      aria-label="Start Recording"
                    >
                      <div className="w-12 h-12 bg-white rounded-full"></div>
                    </button>
                    <button
                      onClick={stopCamera}
                      className="p-3 min-w-[44px] min-h-[44px] bg-white bg-opacity-20 active:bg-opacity-40 active:bg-opacity-30 rounded-full text-white transition-colors touch-manipulation"
                      title="Close Camera"
                      aria-label="Close Camera"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="w-16 h-16 min-w-[64px] min-h-[64px] bg-red-600 active:bg-red-800 active:bg-red-700 rounded-full border-4 border-white flex items-center justify-center transition-colors touch-manipulation"
                    title="Stop Recording"
                    aria-label="Stop Recording"
                  >
                    <div className="w-8 h-8 bg-white rounded-sm"></div>
                  </button>
                )}
              </div>
            </div>
          ) : preview ? (
            <>
              {selectedFile?.type.startsWith('video/') ? (
                <video
                  ref={previewVideoRef}
                  src={preview}
                  className="w-full h-full object-cover"
                  controls
                  loop
                />
              ) : (
                <img
                  src={preview}
                  alt="Story preview"
                  className="w-full h-full object-cover"
                  style={{ filter: filterStyle }}
                />
              )}
              {/* Logo Watermark */}
              <div className="absolute top-4 left-4">
                <Logo size={24} />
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
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p>No media selected</p>
            </div>
          )}
        </div>

        {/* Media Selection Buttons */}
        {!showEditOptions && (
          <div className="flex gap-2 mb-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 px-4 py-3 min-h-[44px] bg-purple-600 active:bg-purple-800 active:bg-purple-700 text-white rounded-lg font-medium transition-colors touch-manipulation"
              aria-label="Select Photo or Video"
            >
              {selectedFile ? 'Change Media' : 'Select Photo/Video'}
            </button>
            <button
              onClick={startCamera}
              className="flex-1 px-4 py-3 min-h-[44px] bg-pink-600 active:bg-pink-800 active:bg-pink-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 touch-manipulation"
              aria-label="Record Video"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Record
            </button>
          </div>
        )}

        {/* Editing Options - Show after recording/selecting */}
        {showEditOptions && preview && (
          <div className="space-y-4">
            {/* Filters */}
            <div>
              <FilterSelector
                selectedFilter={selectedFilter}
                onFilterChange={setSelectedFilter}
              />
            </div>

            {/* Music */}
            <div>
              <MusicSelector
                selectedMusic={selectedMusic}
                onMusicChange={setSelectedMusic}
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-white font-semibold mb-2 text-sm">Tags</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  placeholder="Add a tag (e.g., art, creative)"
                  className="flex-1 px-3 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
                <button
                  onClick={addTag}
                  className="px-4 py-2 min-w-[60px] min-h-[44px] bg-purple-600 active:bg-purple-800 active:bg-purple-700 text-white rounded-lg font-medium transition-colors touch-manipulation text-sm"
                  aria-label="Add Tag"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <div
                    key={tag}
                    className="flex items-center gap-2 bg-purple-600 bg-opacity-50 text-white px-3 py-1 rounded-full text-xs"
                  >
                    <span>#{tag}</span>
                    <button
                      onClick={() => removeTag(tag)}
                      className="active:text-red-300 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Mentions */}
            <div>
              <label className="block text-white font-semibold mb-2 text-sm">Mentions</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={mentionInput}
                  onChange={(e) => setMentionInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addMention()}
                  placeholder="Mention user (e.g., @username)"
                  className="flex-1 px-3 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
                <button
                  onClick={addMention}
                  className="px-4 py-2 min-w-[60px] min-h-[44px] bg-purple-600 active:bg-purple-800 active:bg-purple-700 text-white rounded-lg font-medium transition-colors touch-manipulation text-sm"
                  aria-label="Add Mention"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {mentions.map((mention) => (
                  <div
                    key={mention}
                    className="flex items-center gap-2 bg-pink-600 bg-opacity-50 text-white px-3 py-1 rounded-full text-xs"
                  >
                    <span>@{mention}</span>
                    <button
                      onClick={() => removeMention(mention)}
                      className="active:text-red-300 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Publish Button */}
            <button
              onClick={handlePublish}
              disabled={!selectedFile}
              className="w-full px-6 py-4 min-h-[52px] bg-gradient-to-r from-purple-600 to-purple-700 active:from-purple-800 active:to-purple-900 active:from-purple-700 active:to-purple-800 text-white rounded-lg font-bold text-lg transition-all disabled:opacity-50 disabled: touch-manipulation"
              aria-label="Publish Story"
            >
              Publish Story
            </button>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
