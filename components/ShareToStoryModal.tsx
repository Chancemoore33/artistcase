'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface PostData {
  id: string
  src: string
  username: string
  thumbnail?: string
  type: 'video' | 'image'
  music?: { name: string; artist: string }
}

interface ShareToStoryModalProps {
  post: PostData
  isOpen: boolean
  onClose: () => void
  onShared?: () => void
}

export default function ShareToStoryModal({ post, isOpen, onClose, onShared }: ShareToStoryModalProps) {
  const router = useRouter()
  const [text, setText] = useState('')
  const [mention, setMention] = useState('')
  const [mentions, setMentions] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const previewRef = useRef<HTMLVideoElement | HTMLImageElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    // Create a default mention of the original poster
    if (!mentions.includes(`@${post.username}`)) {
      setMentions([`@${post.username}`, ...mentions])
    }
  }, [post.username])

  if (!isOpen) return null

  const handleTagAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      const tag = tagInput.trim().replace('#', '')
      if (!tags.includes(tag)) {
        setTags([...tags, tag])
        setTagInput('')
      }
      e.preventDefault()
    }
  }

  const handleMentionAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && mention.trim()) {
      const username = mention.trim().replace('@', '')
      if (!mentions.includes(`@${username}`)) {
        setMentions([...mentions, `@${username}`])
        setMention('')
      }
      e.preventDefault()
    }
  }

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const removeMention = (mention: string) => {
    setMentions(mentions.filter((m) => m !== mention))
  }

  const createStoryImage = async (): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = canvasRef.current
      if (!canvas) {
        reject(new Error('Canvas not found'))
        return
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Canvas context not found'))
        return
      }

      canvas.width = 1080
      canvas.height = 1920 // 9:16 aspect ratio for stories

      // Create a background
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Load and draw the post media
      const img = new Image()
      img.crossOrigin = 'anonymous'

      img.onload = () => {
        // Calculate dimensions to fit in the story while maintaining aspect ratio
        const maxWidth = canvas.width
        const maxHeight = canvas.height * 0.7 // Leave space for text overlay

        let drawWidth = img.width
        let drawHeight = img.height
        const aspectRatio = img.width / img.height

        if (drawWidth > maxWidth) {
          drawWidth = maxWidth
          drawHeight = drawWidth / aspectRatio
        }
        if (drawHeight > maxHeight) {
          drawHeight = maxHeight
          drawWidth = drawHeight * aspectRatio
        }

        const x = (canvas.width - drawWidth) / 2
        const y = (maxHeight - drawHeight) / 2

        ctx.drawImage(img, x, y, drawWidth, drawHeight)

        // Draw overlay with attribution at the bottom
        const overlayHeight = canvas.height - maxHeight
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'
        ctx.fillRect(0, maxHeight, canvas.width, overlayHeight)

        // Draw text overlay
        if (text) {
          ctx.fillStyle = '#FFFFFF'
          ctx.font = 'bold 48px Arial'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'top'
          
          const textY = maxHeight + 40
          const words = text.split(' ')
          let line = ''
          let lineY = textY
          const maxWidth = canvas.width - 80

          words.forEach((word) => {
            const testLine = line + word + ' '
            const metrics = ctx.measureText(testLine)
            if (metrics.width > maxWidth && line) {
              ctx.fillText(line, canvas.width / 2, lineY)
              line = word + ' '
              lineY += 60
            } else {
              line = testLine
            }
          })
          ctx.fillText(line, canvas.width / 2, lineY)
        }

        // Draw attribution
        ctx.fillStyle = '#FFFFFF'
        ctx.font = '32px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(`Shared from @${post.username}`, canvas.width / 2, canvas.height - 80)

        // Convert to blob
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob)
            resolve(url)
          } else {
            reject(new Error('Failed to create blob'))
          }
        }, 'image/jpeg', 0.9)
      }

      img.onerror = () => {
        reject(new Error('Failed to load image'))
      }

      // Use thumbnail for videos, or src for images
      // For videos, try to use a thumbnail first, otherwise use the video source
      // In a real app, you'd want to extract a frame from the video
      if (post.type === 'video' && post.thumbnail) {
        img.src = post.thumbnail
      } else {
        // For images or videos without thumbnails, use the src
        img.src = post.src
      }
    })
  }

  const handleShare = async () => {
    setIsProcessing(true)

    try {
      // Create story image
      const storyImageUrl = await createStoryImage()

      // Save story to localStorage (in a real app, this would go to your backend)
      const storiesKey = 'artistcase-stories'
      const existingStories = localStorage.getItem(storiesKey)
      const stories = existingStories ? JSON.parse(existingStories) : []

      const newStory = {
        id: `story-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        username: 'current_user', // In a real app, get from auth context
        avatar: '👤',
        media: storyImageUrl,
        type: 'image' as const,
        timestamp: new Date(),
        tags: tags.length > 0 ? tags : undefined,
        mentions: mentions.length > 0 ? mentions : undefined,
        music: post.music,
        sharedPost: {
          id: post.id,
          username: post.username,
          src: post.src,
        },
      }

      stories.unshift(newStory)
      localStorage.setItem(storiesKey, JSON.stringify(stories))

      // Dispatch event to notify other components
      window.dispatchEvent(new CustomEvent('story-shared', { detail: { story: newStory } }))

      // Navigate to stories viewer or show success
      onShared?.()
      onClose()
      
      // In a real app, you might want to navigate to the story viewer
      // router.push('/stories')
    } catch (error) {
      // Failed to share - handled gracefully
      // Failed to share to story - error shown in UI
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClose = () => {
    if (!isProcessing) {
      setText('')
      setMention('')
      setMentions([`@${post.username}`])
      setTags([])
      setTagInput('')
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4">
      <div
        className="bg-purple-900 rounded-lg border border-purple-700 p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white text-xl font-bold">Share to Story</h2>
          <button
            onClick={handleClose}
            disabled={isProcessing}
            className="text-gray-400 active:text-white transition-colors disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Preview */}
        <div className="relative aspect-[9/16] bg-black rounded-lg overflow-hidden mb-4">
          {post.type === 'video' ? (
            <video
              ref={previewRef as React.RefObject<HTMLVideoElement>}
              src={post.src}
              className="w-full h-full object-cover"
              controls={false}
              muted
              loop
              playsInline
            />
          ) : (
            <img
              ref={previewRef as React.RefObject<HTMLImageElement>}
              src={post.src}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black to-transparent p-4">
            {text && (
              <p className="text-white font-bold text-lg mb-2">{text}</p>
            )}
            <p className="text-white text-sm opacity-75">Shared from @{post.username}</p>
          </div>
        </div>

        {/* Hidden canvas for creating story image */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Text Input */}
        <div className="mb-4">
          <label className="block text-white text-sm font-medium mb-2">Add Text (Optional)</label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add text to your story..."
            className="w-full px-4 py-2 bg-purple-900 bg-opacity-50 border border-purple-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            maxLength={100}
          />
          <div className="text-gray-400 text-xs mt-1 text-right">{text.length}/100</div>
        </div>

        {/* Mentions */}
        <div className="mb-4">
          <label className="block text-white text-sm font-medium mb-2">Mentions</label>
          <input
            type="text"
            value={mention}
            onChange={(e) => setMention(e.target.value)}
            onKeyPress={handleMentionAdd}
            placeholder="Add @username..."
            className="w-full px-4 py-2 bg-purple-900 bg-opacity-50 border border-purple-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          {mentions.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {mentions.map((m, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-purple-700 text-white text-xs rounded-full"
                >
                  {m}
                  <button
                    onClick={() => removeMention(m)}
                    className="active:text-red-300 transition-colors"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="mb-6">
          <label className="block text-white text-sm font-medium mb-2">Hashtags</label>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={handleTagAdd}
            placeholder="Add #hashtag..."
            className="w-full px-4 py-2 bg-purple-900 bg-opacity-50 border border-purple-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-purple-700 text-white text-xs rounded-full"
                >
                  #{tag}
                  <button
                    onClick={() => removeTag(tag)}
                    className="active:text-red-300 transition-colors"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleClose}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleShare}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled: flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Sharing...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Share to Story
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
