'use client'

import React, { useState, useRef, useEffect } from 'react'
import Logo from './Logo'

interface MediaEditorProps {
  mediaUrl: string | null
  mediaType: 'image' | 'video' | null
  onEditComplete: (editedUrl: string) => void
  onClose: () => void
}

interface AdjustmentValues {
  brightness: number
  contrast: number
  saturation: number
  blur: number
  hue: number
  warmth: number
}

interface TextOverlay {
  id: string
  text: string
  x: number
  y: number
  fontSize: number
  color: string
  fontFamily: string
  bold: boolean
  italic: boolean
  alignment: 'left' | 'center' | 'right'
  strokeColor: string
  strokeWidth: number
}

interface StickerOverlay {
  id: string
  emoji: string
  x: number
  y: number
  size: number
  rotation: number
}

const MediaEditor: React.FC<MediaEditorProps> = ({
  mediaUrl,
  mediaType,
  onEditComplete,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const previewVideoRef = useRef<HTMLVideoElement>(null)
  
  const [activeTab, setActiveTab] = useState<'adjust' | 'filters' | 'text' | 'stickers' | 'speed' | 'trim' | 'crop'>('adjust')
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [adjustments, setAdjustments] = useState<AdjustmentValues>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    hue: 0,
    warmth: 0,
  })
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [videoStartTime, setVideoStartTime] = useState(0)
  const [videoEndTime, setVideoEndTime] = useState(0)
  const [videoDuration, setVideoDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([])
  const [stickerOverlays, setStickerOverlays] = useState<StickerOverlay[]>([])
  const [editingTextId, setEditingTextId] = useState<string | null>(null)
  const [currentText, setCurrentText] = useState('')
  const [selectedTextColor, setSelectedTextColor] = useState('#FFFFFF')
  const [selectedFont, setSelectedFont] = useState('Arial')
  const [textBold, setTextBold] = useState(false)
  const [textItalic, setTextItalic] = useState(false)
  const [textAlignment, setTextAlignment] = useState<'left' | 'center' | 'right'>('center')
  const [textStrokeColor, setTextStrokeColor] = useState('#000000')
  const [textStrokeWidth, setTextStrokeWidth] = useState(0)

  const [draggingSticker, setDraggingSticker] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  // Crop and rotation states (for images)
  const [rotation, setRotation] = useState(0)
  const [cropX, setCropX] = useState(0)
  const [cropY, setCropY] = useState(0)
  const [cropWidth, setCropWidth] = useState(100)
  const [cropHeight, setCropHeight] = useState(100)
  const [isCropping, setIsCropping] = useState(false)

  const filters = [
    { id: 'none', name: 'Original', css: '', preview: 'from-purple-500 to-pink-500' },
    { id: 'vintage', name: 'Vintage', css: 'sepia(50%) contrast(110%)', preview: 'from-yellow-600 to-orange-600' },
    { id: 'bw', name: 'B&W', css: 'grayscale(100%)', preview: 'from-gray-400 to-gray-700' },
    { id: 'sepia', name: 'Sepia', css: 'sepia(100%)', preview: 'from-amber-700 to-amber-900' },
    { id: 'cool', name: 'Cool', css: 'hue-rotate(180deg) brightness(105%)', preview: 'from-blue-400 to-cyan-400' },
    { id: 'warm', name: 'Warm', css: 'hue-rotate(-30deg) brightness(110%)', preview: 'from-orange-400 to-red-400' },
    { id: 'dramatic', name: 'Dramatic', css: 'contrast(125%) brightness(95%) saturate(120%)', preview: 'from-purple-700 to-indigo-700' },
    { id: 'cinematic', name: 'Cinematic', css: 'contrast(110%) brightness(105%) saturate(120%)', preview: 'from-gray-800 to-gray-900' },
    { id: 'noir', name: 'Noir', css: 'grayscale(100%) contrast(150%)', preview: 'from-black to-gray-800' },
    { id: 'vibrant', name: 'Vibrant', css: 'saturate(150%) brightness(110%)', preview: 'from-pink-500 via-purple-500 to-blue-500' },
    { id: 'sunset', name: 'Sunset', css: 'hue-rotate(-20deg) saturate(130%) brightness(110%)', preview: 'from-orange-500 via-pink-500 to-purple-500' },
    { id: 'ocean', name: 'Ocean', css: 'hue-rotate(200deg) saturate(120%)', preview: 'from-blue-400 to-teal-400' },
  ]

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2, 3]

  const fonts = ['Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Georgia', 'Verdana', 'Comic Sans MS']

  const stickers = ['🎨', '✨', '🎭', '🎵', '🎬', '🌟', '💫', '🔥', '💜', '🎪', '🎯', '🎤', '🎸', '🎹', '🥁', '🎺', '🎻', '🎧', '📷', '🎥', '💎', '👑', '⭐', '💖']

  // Initialize video duration
  useEffect(() => {
    if (mediaType === 'video' && previewVideoRef.current) {
      const video = previewVideoRef.current
      video.onloadedmetadata = () => {
        const duration = video.duration
        setVideoDuration(duration)
        setVideoEndTime(duration)
      }
    }
  }, [mediaUrl, mediaType])

  // Update current time for video
  useEffect(() => {
    if (mediaType === 'video' && previewVideoRef.current) {
      const video = previewVideoRef.current
      const updateTime = () => setCurrentTime(video.currentTime)
      video.addEventListener('timeupdate', updateTime)
      return () => video.removeEventListener('timeupdate', updateTime)
    }
  }, [mediaType])

  // Apply playback speed
  useEffect(() => {
    if (previewVideoRef.current) {
      previewVideoRef.current.playbackRate = playbackSpeed
    }
  }, [playbackSpeed])

  const handlePlayPause = () => {
    if (previewVideoRef.current) {
      if (isPlaying) {
        previewVideoRef.current.pause()
      } else {
        previewVideoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleSeek = (time: number) => {
    if (previewVideoRef.current) {
      previewVideoRef.current.currentTime = time
      setCurrentTime(time)
    }
  }

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mediaType !== 'video') return
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = clickX / rect.width
    const time = percentage * videoDuration
    handleSeek(time)
  }

  const applyFiltersAndAdjustments = () => {
    // This is handled via CSS filters in real-time preview
  }

  const getFilterStyle = () => {
    const filter = filters.find(f => f.id === selectedFilter)
    return `
      ${filter?.css || ''}
      brightness(${adjustments.brightness}%)
      contrast(${adjustments.contrast}%)
      saturate(${adjustments.saturation}%)
      blur(${adjustments.blur}px)
      hue-rotate(${adjustments.hue}deg)
    `.trim()
  }

  const handleSave = async () => {
    if (!canvasRef.current || !mediaUrl) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    if (mediaType === 'video' && previewVideoRef.current) {
      canvas.width = previewVideoRef.current.videoWidth || 1080
      canvas.height = previewVideoRef.current.videoHeight || 1920
      
      // Draw video frame
      ctx.drawImage(previewVideoRef.current, 0, 0, canvas.width, canvas.height)
    } else if (mediaType === 'image' && imageRef.current) {
      const img = imageRef.current
      const imgWidth = img.naturalWidth || 1080
      const imgHeight = img.naturalHeight || 1920
      
      // Calculate crop dimensions
      const cropPixelX = (cropX / 100) * imgWidth
      const cropPixelY = (cropY / 100) * imgHeight
      const cropPixelWidth = (cropWidth / 100) * imgWidth
      const cropPixelHeight = (cropHeight / 100) * imgHeight
      
      // Set canvas to cropped size
      canvas.width = cropPixelWidth
      canvas.height = cropPixelHeight
      
      // Save context
      ctx.save()
      
      // Translate to center for rotation
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.rotate((rotation * Math.PI) / 180)
      
      // Draw cropped and rotated image
      ctx.drawImage(
        img,
        cropPixelX, cropPixelY, cropPixelWidth, cropPixelHeight,
        -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height
      )
      
      ctx.restore()
    }

    // Apply filters and adjustments (simplified - would need more complex processing for production)
    // For now, we'll export with overlays and let CSS handle filters

    // Draw text overlays
    textOverlays.forEach(overlay => {
      ctx.save()
      ctx.font = `${overlay.bold ? 'bold' : ''} ${overlay.italic ? 'italic' : ''} ${overlay.fontSize}px ${overlay.fontFamily}`
      ctx.fillStyle = overlay.color
      ctx.strokeStyle = overlay.strokeColor
      ctx.lineWidth = overlay.strokeWidth
      ctx.textAlign = overlay.alignment as CanvasTextAlign
      
      const x = overlay.x
      const y = overlay.y
      
      if (overlay.strokeWidth > 0) {
        ctx.strokeText(overlay.text, x, y)
      }
      ctx.fillText(overlay.text, x, y)
      ctx.restore()
    })

    // Draw stickers
    stickerOverlays.forEach(sticker => {
      ctx.save()
      ctx.translate(sticker.x + sticker.size / 2, sticker.y + sticker.size / 2)
      ctx.rotate((sticker.rotation * Math.PI) / 180)
      ctx.font = `${sticker.size}px Arial`
      ctx.fillText(sticker.emoji, -sticker.size / 2, sticker.size / 2)
      ctx.restore()
    })

    // Export
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        onEditComplete(url)
      }
    }, mediaType === 'video' ? 'image/png' : 'image/png')
  }

  const addTextOverlay = () => {
    if (!currentText.trim()) return
    const newOverlay: TextOverlay = {
      id: Date.now().toString(),
      text: currentText,
      x: 540, // Center
      y: 960, // Center
      fontSize: 40,
      color: selectedTextColor,
      fontFamily: selectedFont,
      bold: textBold,
      italic: textItalic,
      alignment: textAlignment,
      strokeColor: textStrokeColor,
      strokeWidth: textStrokeWidth,
    }
    setTextOverlays([...textOverlays, newOverlay])
    setCurrentText('')
    setEditingTextId(newOverlay.id)
  }

  const addSticker = (emoji: string) => {
    const newSticker: StickerOverlay = {
      id: Date.now().toString(),
      emoji,
      x: 540,
      y: 960,
      size: 60,
      rotation: 0,
    }
    setStickerOverlays([...stickerOverlays, newSticker])
  }

  const handleStickerDrag = (e: React.MouseEvent | React.TouchEvent, stickerId: string) => {
    const isTouch = 'touches' in e
    const clientX = isTouch ? e.touches[0]?.clientX || 0 : (e as React.MouseEvent).clientX
    const clientY = isTouch ? e.touches[0]?.clientY || 0 : (e as React.MouseEvent).clientY

    if (e.type === 'mousedown' || e.type === 'touchstart') {
      setDraggingSticker(stickerId)
      const sticker = stickerOverlays.find(s => s.id === stickerId)
      if (sticker) {
        setDragOffset({
          x: clientX - sticker.x,
          y: clientY - sticker.y,
        })
      }
    } else if ((e.type === 'mousemove' || e.type === 'touchmove') && draggingSticker === stickerId) {
      setStickerOverlays(stickerOverlays.map(s => 
        s.id === stickerId 
          ? { ...s, x: clientX - dragOffset.x, y: clientY - dragOffset.y }
          : s
      ))
    } else if (e.type === 'mouseup' || e.type === 'touchend') {
      setDraggingSticker(null)
    }
  }

  if (!mediaUrl || !mediaType) return null

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-black">
        <button
          onClick={onClose}
          className="text-white active:text-gray-300 transition-colors px-3 py-2 min-h-[44px] min-w-[44px] touch-manipulation"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h2 className="text-white text-lg font-bold">Edit</h2>
        <button
          onClick={handleSave}
          className="px-6 py-2 min-h-[44px] bg-purple-600 active:bg-purple-700 text-white rounded-full font-semibold transition-colors touch-manipulation"
        >
          Save
        </button>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Preview Area - Mobile Optimized */}
        <div className="flex-1 flex items-center justify-center p-2 bg-black relative overflow-hidden">
          <div className="relative w-full h-full aspect-[9/16] bg-black rounded-lg overflow-hidden" style={{ maxWidth: '100vw', maxHeight: 'calc(100vh - 18rem)', width: '100%' }}>
            {mediaType === 'video' ? (
              <>
                <video
                  ref={previewVideoRef}
                  src={mediaUrl}
                  className="w-full h-full object-cover"
                  loop
                  muted
                  playsInline
                  style={{ filter: getFilterStyle() }}
                />
                {/* Video Controls */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                  <div className="mb-2">
                    <div 
                      className="w-full h-1 bg-white bg-opacity-30 rounded-full relative touch-manipulation"
                      onClick={handleTimelineClick}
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
                  <div className="flex items-center justify-between text-white text-xs mb-2">
                    <span>{Math.floor(currentTime)}s</span>
                    <span>{Math.floor(videoDuration)}s</span>
                  </div>
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={handlePlayPause}
                      className="w-12 h-12 min-w-[48px] min-h-[48px] bg-white bg-opacity-20 rounded-full flex items-center justify-center text-white active:bg-opacity-30 transition-colors touch-manipulation"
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
                  </div>
                </div>
              </>
            ) : (
              <div className="relative w-full h-full overflow-hidden" style={{
                transform: `rotate(${rotation}deg)`,
                transformOrigin: 'center center',
              }}>
                <img
                  ref={imageRef}
                  src={mediaUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  style={{ 
                    filter: getFilterStyle(),
                    objectPosition: `${cropX}% ${cropY}%`,
                    objectFit: 'cover',
                    width: `${cropWidth}%`,
                    height: `${cropHeight}%`,
                    marginLeft: `${-cropX}%`,
                    marginTop: `${-cropY}%`,
                  }}
                />
              </div>
            )}
            
            {/* Overlays */}
            <div className="absolute inset-0 pointer-events-none">
              {textOverlays.map(overlay => (
                <div
                  key={overlay.id}
                  className="absolute pointer-events-auto"
                  style={{
                    left: `${overlay.x}px`,
                    top: `${overlay.y}px`,
                    fontSize: `${overlay.fontSize}px`,
                    color: overlay.color,
                    fontFamily: overlay.fontFamily,
                    fontWeight: overlay.bold ? 'bold' : 'normal',
                    fontStyle: overlay.italic ? 'italic' : 'normal',
                    textAlign: overlay.alignment,
                    textShadow: overlay.strokeWidth > 0 
                      ? `${overlay.strokeWidth}px ${overlay.strokeWidth}px 0 ${overlay.strokeColor}, -${overlay.strokeWidth}px -${overlay.strokeWidth}px 0 ${overlay.strokeColor}, ${overlay.strokeWidth}px -${overlay.strokeWidth}px 0 ${overlay.strokeColor}, -${overlay.strokeWidth}px ${overlay.strokeWidth}px 0 ${overlay.strokeColor}`
                      : 'none',
                    transform: editingTextId === overlay.id ? 'scale(1.05)' : 'scale(1)',
                    transition: 'transform 0.2s',
                  }}
                  onClick={() => setEditingTextId(overlay.id)}
                >
                  {overlay.text}
                </div>
              ))}
              {stickerOverlays.map(sticker => (
                <div
                  key={sticker.id}
                  className="absolute pointer-events-auto touch-manipulation"
                  style={{
                    left: `${sticker.x}px`,
                    top: `${sticker.y}px`,
                    fontSize: `${sticker.size}px`,
                    transform: `rotate(${sticker.rotation}deg)`,
                  }}
                  onMouseDown={(e) => handleStickerDrag(e, sticker.id)}
                  onMouseMove={(e) => handleStickerDrag(e, sticker.id)}
                  onMouseUp={(e) => handleStickerDrag(e, sticker.id)}
                  onTouchStart={(e) => handleStickerDrag(e, sticker.id)}
                  onTouchMove={(e) => handleStickerDrag(e, sticker.id)}
                  onTouchEnd={(e) => handleStickerDrag(e, sticker.id)}
                >
                  {sticker.emoji}
                </div>
              ))}
            </div>

            {/* Logo Watermark */}
            <div className="absolute top-4 right-4 opacity-80">
              <Logo size={32} />
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Editing Tools - Bottom Panel (Mobile Only) */}
        <div className="w-full bg-gray-900 border-t border-gray-800 flex flex-col" style={{ maxHeight: '50dvh' }}>
          {/* Tabs */}
          <div className="flex gap-1 p-2 border-b border-gray-800 overflow-x-auto">
            {[
              { id: 'adjust', label: 'Adjust', icon: '⚙️' },
              { id: 'filters', label: 'Filter', icon: '🎨' },
              { id: 'text', label: 'Text', icon: '✏️' },
              { id: 'stickers', label: 'Stickers', icon: '⭐' },
              ...(mediaType === 'image' ? [
                { id: 'crop', label: 'Crop', icon: '✂️' },
              ] : []),
              ...(mediaType === 'video' ? [
                { id: 'speed', label: 'Speed', icon: '⚡' },
                { id: 'trim', label: 'Trim', icon: '✂️' },
              ] : []),
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-300 active:bg-gray-700'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Adjust Tab */}
            {activeTab === 'adjust' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Brightness</label>
                    <span className="text-gray-400 text-xs">{adjustments.brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={adjustments.brightness}
                    onChange={(e) => setAdjustments({ ...adjustments, brightness: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Contrast</label>
                    <span className="text-gray-400 text-xs">{adjustments.contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={adjustments.contrast}
                    onChange={(e) => setAdjustments({ ...adjustments, contrast: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Saturation</label>
                    <span className="text-gray-400 text-xs">{adjustments.saturation}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={adjustments.saturation}
                    onChange={(e) => setAdjustments({ ...adjustments, saturation: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Warmth</label>
                    <span className="text-gray-400 text-xs">{adjustments.warmth}</span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={adjustments.warmth}
                    onChange={(e) => setAdjustments({ ...adjustments, warmth: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Blur</label>
                    <span className="text-gray-400 text-xs">{adjustments.blur}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={adjustments.blur}
                    onChange={(e) => setAdjustments({ ...adjustments, blur: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <button
                  onClick={() => setAdjustments({ brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0, warmth: 0 })}
                  className="w-full px-4 py-2 min-h-[44px] bg-gray-800 active:bg-gray-700 text-white rounded-lg font-medium transition-colors touch-manipulation"
                >
                  Reset
                </button>
              </div>
            )}

            {/* Filters Tab */}
            {activeTab === 'filters' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {filters.map(filter => (
                    <button
                      key={filter.id}
                      onClick={() => setSelectedFilter(filter.id)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        selectedFilter === filter.id
                          ? 'border-purple-500 ring-2 ring-purple-500'
                          : 'border-transparent active:border-gray-600'
                      }`}
                    >
                      <div className={`w-full h-full bg-gradient-to-br ${filter.preview}`} />
                      <div className="bg-black bg-opacity-50 text-white text-xs p-1 text-center">
                        {filter.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Text Tab */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <input
                  type="text"
                  value={currentText}
                  onChange={(e) => setCurrentText(e.target.value)}
                  placeholder="Enter text..."
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-white text-xs mb-1 block">Font Size</label>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={40}
                      onChange={(e) => {}}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-xs mb-1 block">Font</label>
                    <select
                      value={selectedFont}
                      onChange={(e) => setSelectedFont(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
                    >
                      {fonts.map(font => (
                        <option key={font} value={font}>{font}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-white text-xs mb-2 block">Text Color</label>
                  <div className="flex gap-2 flex-wrap">
                    {['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080'].map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedTextColor(color)}
                        className={`w-8 h-8 rounded-full border-2 ${
                          selectedTextColor === color ? 'border-white ring-2 ring-purple-500' : 'border-gray-600'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setTextBold(!textBold)}
                    className={`flex-1 px-3 py-2 rounded-lg font-medium transition-colors ${
                      textBold ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-300'
                    }`}
                  >
                    Bold
                  </button>
                  <button
                    onClick={() => setTextItalic(!textItalic)}
                    className={`flex-1 px-3 py-2 rounded-lg font-medium transition-colors ${
                      textItalic ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-300'
                    }`}
                  >
                    Italic
                  </button>
                </div>

                <button
                  onClick={addTextOverlay}
                  disabled={!currentText.trim()}
                  className="w-full px-4 py-2 min-h-[44px] bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 touch-manipulation"
                >
                  Add Text
                </button>

                {textOverlays.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-white text-sm">Text Overlays:</label>
                    {textOverlays.map((overlay, index) => (
                      <div key={overlay.id} className="flex items-center justify-between bg-gray-800 p-2 rounded">
                        <span className="text-white text-sm truncate">{overlay.text}</span>
                        <button
                          onClick={() => setTextOverlays(textOverlays.filter((_, i) => i !== index))}
                          className="text-red-400 active:text-red-300 min-h-[44px] min-w-[44px] touch-manipulation"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Stickers Tab */}
            {activeTab === 'stickers' && (
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-3">
                  {stickers.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => addSticker(emoji)}
                      className="aspect-square bg-gray-800 active:bg-gray-700 rounded-lg flex items-center justify-center text-3xl transition-colors min-h-[44px] min-w-[44px] touch-manipulation"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                {stickerOverlays.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-white text-sm">Added Stickers:</label>
                    {stickerOverlays.map((sticker, index) => (
                      <div key={sticker.id} className="flex items-center justify-between bg-gray-800 p-2 rounded">
                        <span className="text-2xl">{sticker.emoji}</span>
                        <button
                          onClick={() => setStickerOverlays(stickerOverlays.filter((_, i) => i !== index))}
                          className="text-red-400 active:text-red-300 min-h-[44px] min-w-[44px] touch-manipulation"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Crop Tab (Image Only) */}
            {activeTab === 'crop' && mediaType === 'image' && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-white text-lg font-bold mb-4">Crop & Rotate</div>
                </div>
                
                {/* Rotation */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Rotation</label>
                    <span className="text-gray-400 text-xs">{rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => setRotation(rotation - 90)}
                      className="flex-1 px-3 py-2 min-h-[44px] bg-gray-800 active:bg-gray-700 text-white rounded-lg text-sm touch-manipulation"
                    >
                      -90°
                    </button>
                    <button
                      onClick={() => setRotation(0)}
                      className="flex-1 px-3 py-2 min-h-[44px] bg-gray-800 active:bg-gray-700 text-white rounded-lg text-sm touch-manipulation"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => setRotation(rotation + 90)}
                      className="flex-1 px-3 py-2 min-h-[44px] bg-gray-800 active:bg-gray-700 text-white rounded-lg text-sm touch-manipulation"
                    >
                      +90°
                    </button>
                  </div>
                </div>

                {/* Crop Position X */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Crop X</label>
                    <span className="text-gray-400 text-xs">{cropX.toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={cropX}
                    onChange={(e) => setCropX(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Crop Position Y */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Crop Y</label>
                    <span className="text-gray-400 text-xs">{cropY.toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={cropY}
                    onChange={(e) => setCropY(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Crop Width */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Crop Width</label>
                    <span className="text-gray-400 text-xs">{cropWidth.toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={cropWidth}
                    onChange={(e) => setCropWidth(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Crop Height */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-white text-sm">Crop Height</label>
                    <span className="text-gray-400 text-xs">{cropHeight.toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={cropHeight}
                    onChange={(e) => setCropHeight(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Aspect Ratio Presets */}
                <div>
                  <label className="text-white text-sm mb-2 block">Aspect Ratio</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: '1:1', ratio: 1 },
                      { label: '4:3', ratio: 4/3 },
                      { label: '16:9', ratio: 16/9 },
                      { label: '3:4', ratio: 3/4 },
                      { label: '9:16', ratio: 9/16 },
                      { label: 'Free', ratio: 0 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        onClick={() => {
                          if (preset.ratio > 0) {
                            const currentRatio = cropWidth / cropHeight
                            if (currentRatio > preset.ratio) {
                              setCropHeight(cropWidth / preset.ratio)
                            } else {
                              setCropWidth(cropHeight * preset.ratio)
                            }
                          }
                        }}
                        className="px-3 py-2 min-h-[44px] bg-gray-800 active:bg-gray-700 text-white rounded-lg text-sm touch-manipulation"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reset Crop */}
                <button
                  onClick={() => {
                    setCropX(0)
                    setCropY(0)
                    setCropWidth(100)
                    setCropHeight(100)
                    setRotation(0)
                  }}
                  className="w-full px-4 py-2 bg-gray-800 active:bg-gray-700 text-white rounded-lg font-medium"
                >
                  Reset All
                </button>
              </div>
            )}

            {/* Speed Tab (Video Only) */}
            {activeTab === 'speed' && mediaType === 'video' && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-white text-3xl font-bold mb-2">{playbackSpeed}x</div>
                  <div className="text-gray-400 text-sm">Playback Speed</div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {speedOptions.map(speed => (
                    <button
                      key={speed}
                      onClick={() => setPlaybackSpeed(speed)}
                      className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                        playbackSpeed === speed
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-800 text-gray-300 active:bg-gray-700'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Trim Tab (Video Only) */}
            {activeTab === 'trim' && mediaType === 'video' && (
              <div className="space-y-4">
                <div>
                  <label className="text-white text-sm mb-2 block">Start Time: {Math.floor(videoStartTime)}s</label>
                  <input
                    type="range"
                    min="0"
                    max={videoDuration}
                    value={videoStartTime}
                    onChange={(e) => {
                      const start = parseFloat(e.target.value)
                      setVideoStartTime(start)
                      if (start >= videoEndTime) {
                        setVideoEndTime(Math.min(start + 1, videoDuration))
                      }
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-white text-sm mb-2 block">End Time: {Math.floor(videoEndTime)}s</label>
                  <input
                    type="range"
                    min="0"
                    max={videoDuration}
                    value={videoEndTime}
                    onChange={(e) => {
                      const end = parseFloat(e.target.value)
                      setVideoEndTime(end)
                      if (end <= videoStartTime) {
                        setVideoStartTime(Math.max(end - 1, 0))
                      }
                    }}
                    className="w-full"
                  />
                </div>
                <div className="text-center text-gray-400 text-sm">
                  Duration: {Math.floor(videoEndTime - videoStartTime)}s
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MediaEditor
