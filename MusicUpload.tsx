'use client'

import React, { useState, useRef } from 'react'
import { PlaylistSong } from './PlaylistManager'
import { createNotification } from '@/utils/notifications'
import Logo from './Logo'

interface MusicUploadProps {
  onUploadComplete: (song: PlaylistSong) => void
}

const MusicUpload: React.FC<MusicUploadProps> = ({ onUploadComplete }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [songName, setSongName] = useState('')
  const [artistName, setArtistName] = useState('')
  const [duration, setDuration] = useState('0:00')
  const [taggedArtists, setTaggedArtists] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('audio/')) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setAudioUrl(url)

      // Try to extract filename as default song name
      const fileName = file.name.replace(/\.[^/.]+$/, '')
      if (!songName) {
        // Try to parse artist - song format
        const parts = fileName.split(' - ')
        if (parts.length >= 2) {
          setArtistName(parts[0].trim())
          setSongName(parts.slice(1).join(' - ').trim())
        } else {
          setSongName(fileName)
        }
      }

      // Load audio to get duration
      if (audioRef.current) {
        audioRef.current.src = url
        audioRef.current.onloadedmetadata = () => {
          if (audioRef.current) {
            const dur = audioRef.current.duration
            const minutes = Math.floor(dur / 60)
            const seconds = Math.floor(dur % 60)
            setDuration(`${minutes}:${seconds.toString().padStart(2, '0')}`)
          }
        }
      }
    } else {
      // Invalid file type - validation handled by UI
      return
    }
  }

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleUpload = () => {
    if (!selectedFile || !songName.trim()) {
      // Validation handled by UI
      return
      return
    }

    setIsUploading(true)

    // Create a unique ID for the uploaded song
    const songId = `uploaded-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Convert cover image to base64 if provided
    const processCoverImage = (): Promise<string | undefined> => {
      return new Promise((resolve) => {
        if (coverFile) {
          const coverReader = new FileReader()
          coverReader.onloadend = () => {
            resolve(coverReader.result as string)
          }
          coverReader.readAsDataURL(coverFile)
        } else {
          resolve(undefined)
        }
      })
    }

    // Process cover image first, then audio
    processCoverImage().then((coverImageBase64) => {
      // Create song object
      const newSong: PlaylistSong = {
        id: songId,
        name: songName.trim(),
        artist: artistName.trim() || 'Unknown Artist',
        duration: duration,
        source: 'playlist',
        coverImage: coverImageBase64,
        taggedArtists: taggedArtists.length > 0 ? taggedArtists : undefined,
      }

      // Store the audio file in localStorage (as base64 for simplicity)
      // Note: In production, you'd upload to a server
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64Audio = reader.result as string
        
        // Store audio data separately
        const audioStorageKey = `artistcase-audio-${songId}`
        localStorage.setItem(audioStorageKey, base64Audio)

        // Add to playlist
        const existingPlaylist = localStorage.getItem('artistcase-playlist')
        const playlist: PlaylistSong[] = existingPlaylist ? JSON.parse(existingPlaylist) : []
        playlist.push(newSong)
        localStorage.setItem('artistcase-playlist', JSON.stringify(playlist))

        // Create notification for playlist addition
        createNotification({
          type: 'playlist_add',
          username: 'currentuser', // In real app, get from auth
          displayName: 'You',
          avatar: '👤',
          message: `Added "${newSong.name}" by ${newSong.artist} to your playlist`,
        })

        // Notify parent component
        onUploadComplete(newSong)

        // Reset form
        setSelectedFile(null)
        setCoverFile(null)
        setAudioUrl(null)
        setCoverPreview(null)
        setSongName('')
        setArtistName('')
        setDuration('0:00')
        setTaggedArtists([])
        setTagInput('')
        setIsUploading(false)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        if (coverInputRef.current) {
          coverInputRef.current.value = ''
        }
        if (audioRef.current) {
          audioRef.current.pause()
          audioRef.current.src = ''
          setIsPlaying(false)
        }
      }
      reader.readAsDataURL(selectedFile)
    })
  }

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setCoverFile(file)
      const url = URL.createObjectURL(file)
      setCoverPreview(url)
    } else {
      // Invalid image file - validation handled by UI
      return
    }
  }

  const addTaggedArtist = () => {
    const username = tagInput.trim().replace('@', '')
    if (username && !taggedArtists.includes(username)) {
      setTaggedArtists([...taggedArtists, username])
      setTagInput('')
    }
  }

  const removeTaggedArtist = (username: string) => {
    setTaggedArtists(taggedArtists.filter(u => u !== username))
  }

  const handleCancel = () => {
    setSelectedFile(null)
    setCoverFile(null)
    setAudioUrl(null)
    setCoverPreview(null)
    setSongName('')
    setArtistName('')
    setDuration('0:00')
    setTaggedArtists([])
    setTagInput('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (coverInputRef.current) {
      coverInputRef.current.value = ''
    }
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
      setIsPlaying(false)
    }
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold">Upload Your Music</h3>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 active:from-pink-700 active:to-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Select File
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {selectedFile && (
        <div className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-4 space-y-4">
          {/* Song Cover Image */}
          <div>
            <label className="text-white text-sm mb-2 block">Song Cover (Optional)</label>
            <div className="flex items-center gap-4">
              {coverPreview ? (
                <div className="relative group">
                  <img
                    src={coverPreview}
                    alt="Song cover preview"
                    className="w-32 h-32 object-cover rounded-lg border border-purple-600"
                  />
                  {/* Logo Watermark on Song Cover */}
                  <div className="absolute top-2 right-2 opacity-90">
                    <Logo size={24} />
                  </div>
                  <button
                    onClick={() => {
                      setCoverFile(null)
                      setCoverPreview(null)
                      if (coverInputRef.current) {
                        coverInputRef.current.value = ''
                      }
                    }}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-600 active:bg-red-700 rounded-full flex items-center justify-center text-white opacity-0 group-active:opacity-100 transition-opacity"
                    title="Remove cover"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="w-32 h-32 bg-purple-800 bg-opacity-50 rounded-lg border border-purple-600 border-dashed flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
              <div className="flex-1">
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverSelect}
                  className="hidden"
                />
                <button
                  onClick={() => coverInputRef.current?.click()}
                  className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors text-sm"
                >
                  {coverPreview ? 'Change Cover' : 'Add Cover Image'}
                </button>
                <p className="text-gray-400 text-xs mt-1">JPG, PNG, or WebP (max 5MB)</p>
              </div>
            </div>
          </div>

          {/* Audio Preview */}
          <div className="flex items-center gap-4 p-3 bg-black bg-opacity-30 rounded-lg">
            {coverPreview && (
              <img
                src={coverPreview}
                alt="Song cover"
                className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
              />
            )}
            <button
              onClick={handlePlayPause}
              className="w-12 h-12 bg-purple-600 active:bg-purple-700 rounded-full flex items-center justify-center text-white transition-colors flex-shrink-0"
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
            <div className="flex-1 min-w-0">
              <div className="text-white font-medium truncate">{selectedFile.name}</div>
              <div className="text-gray-400 text-xs">Duration: {duration}</div>
            </div>
          </div>

          {/* Song Details Form */}
          <div className="space-y-3">
            <div>
              <label className="text-white text-sm mb-2 block">Song Name *</label>
              <input
                type="text"
                value={songName}
                onChange={(e) => setSongName(e.target.value)}
                placeholder="Enter song name"
                className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="text-white text-sm mb-2 block">Artist Name</label>
              <input
                type="text"
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="Enter artist name"
                className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Tag Other Artists */}
            <div>
              <label className="text-white text-sm mb-2 block">Tag Other Artists (Optional)</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTaggedArtist()}
                  placeholder="@username"
                  className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  onClick={addTaggedArtist}
                  className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors text-sm"
                >
                  Add
                </button>
              </div>
              {taggedArtists.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {taggedArtists.map((username) => (
                    <div
                      key={username}
                      className="flex items-center gap-2 bg-pink-600 bg-opacity-50 text-white px-3 py-1 rounded-full text-sm"
                    >
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          if (typeof window !== 'undefined') {
                            window.location.href = `/profile?user=${username}`
                          }
                        }}
                        className="active:text-purple-200 transition-colors  underline"
                        title={`View @${username}'s profile`}
                      >
                        @{username}
                      </button>
                      <button
                        onClick={() => removeTaggedArtist(username)}
                        className="active:text-red-300 transition-colors"
                        title="Remove tag"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="flex-1 px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!songName.trim() || isUploading}
              className="flex-1 px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled: flex items-center justify-center gap-2"
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Add to Playlist
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Hidden audio element for preview */}
      <audio ref={audioRef} onEnded={() => setIsPlaying(false)} />
    </div>
  )
}

export default MusicUpload
