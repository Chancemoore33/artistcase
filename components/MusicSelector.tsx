'use client'

import React, { useState, useEffect } from 'react'
import { PlaylistSong } from './PlaylistManager'
import MusicUpload from './MusicUpload'
import { createNotification } from '@/utils/notifications'
import Logo from './Logo'

interface MusicSelectorProps {
  selectedMusic: string | null
  onMusicChange: (music: string | null) => void
}

const libraryTracks = [
  { id: '1', name: 'Upbeat Pop', artist: 'Artist 1', duration: '0:30' },
  { id: '2', name: 'Chill Vibes', artist: 'Artist 2', duration: '0:30' },
  { id: '3', name: 'Electronic Beat', artist: 'Artist 3', duration: '0:30' },
  { id: '4', name: 'Hip Hop Flow', artist: 'Artist 4', duration: '0:30' },
  { id: '5', name: 'Rock Anthem', artist: 'Artist 5', duration: '0:30' },
  { id: '6', name: 'Jazz Lounge', artist: 'Artist 6', duration: '0:30' },
]

const MusicSelector: React.FC<MusicSelectorProps> = ({
  selectedMusic,
  onMusicChange,
}) => {
  const [isPlaying, setIsPlaying] = useState<string | null>(null)
  const [playlist, setPlaylist] = useState<PlaylistSong[]>([])

  // Load playlist from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('artistcase-playlist')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setPlaylist(parsed)
      } catch (e) {
        // Failed to load playlist - will retry
      }
    }

    // Listen for storage changes (when playlist is updated in another component)
    const handleStorageChange = () => {
      const updated = localStorage.getItem('artistcase-playlist')
      if (updated) {
        try {
          setPlaylist(JSON.parse(updated))
        } catch (e) {
          // Failed to load playlist - will retry
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    // Also check periodically for same-tab updates - reduced frequency for performance
    const interval = setInterval(handleStorageChange, 2000)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  const handleSelect = (trackId: string) => {
    if (selectedMusic === trackId) {
      onMusicChange(null)
      setIsPlaying(null)
    } else {
      onMusicChange(trackId)
      setIsPlaying(trackId)
    }
  }

  const allTracks = [...playlist, ...libraryTracks.filter(t => !playlist.some(p => p.id === t.id))]

  const [showUpload, setShowUpload] = useState(false)

  const handleUploadComplete = () => {
    // Reload playlist from localStorage
    const saved = localStorage.getItem('artistcase-playlist')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setPlaylist(parsed)
      } catch (e) {
        // Failed to load playlist - will retry
      }
    }
    setShowUpload(false)
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold">Add Music</h3>
        <div className="flex items-center gap-2">
          {playlist.length > 0 && (
            <span className="text-xs text-purple-300 bg-purple-600 bg-opacity-30 px-2 py-1 rounded">
              {playlist.length} in playlist
            </span>
          )}
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="px-3 py-1 bg-gradient-to-r from-pink-600 to-purple-600 active:from-pink-700 active:to-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-1 text-xs"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Upload
          </button>
        </div>
      </div>

      {/* Music Upload Section */}
      {showUpload && (
        <div className="mb-4 p-4 bg-purple-900 bg-opacity-30 rounded-lg border border-purple-700">
          <MusicUpload onUploadComplete={handleUploadComplete} />
        </div>
      )}
      
      {playlist.length > 0 && (
        <div className="mb-4">
          <h4 className="text-white font-medium text-sm mb-2 flex items-center gap-2">
            <svg className="w-4 h-4 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
            </svg>
            My Playlist
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {playlist.map((track) => (
              <button
                key={track.id}
                onClick={() => handleSelect(track.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
                  selectedMusic === track.id
                    ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                    : 'bg-purple-600 bg-opacity-30 text-gray-200 active:bg-opacity-40 border border-purple-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  {(track as any).coverImage ? (
                    <div className="relative w-10 h-10 rounded object-cover flex-shrink-0">
                      <img
                        src={(track as any).coverImage}
                        alt={`${track.name} cover`}
                        className="w-10 h-10 rounded object-cover"
                      />
                      {/* Logo Watermark on Song Cover */}
                      <div className="absolute bottom-0 right-0 opacity-90">
                        <Logo size={14} />
                      </div>
                    </div>
                  ) : (
                    <div className="w-10 h-10 bg-purple-500 rounded flex items-center justify-center flex-shrink-0">
                      {isPlaying === track.id ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                        </svg>
                      )}
                    </div>
                  )}
                  <div className="text-left flex-1 min-w-0">
                    <div className="font-medium truncate">{track.name}</div>
                    <div className="text-xs opacity-75 truncate">{track.artist}</div>
                    {(track as any).taggedArtists && (track as any).taggedArtists.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(track as any).taggedArtists.slice(0, 2).map((username: string) => (
                          <button
                            key={username}
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              window.location.href = `/profile?user=${username}`
                            }}
                            className="text-xs text-purple-300 active:text-purple-200 transition-colors underline"
                            title={`View @${username}'s profile`}
                          >
                            @{username}
                          </button>
                        ))}
                        {(track as any).taggedArtists && (track as any).taggedArtists.length > 2 && (
                          <span className="text-xs text-gray-400">+{(track as any).taggedArtists.length - 2}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs opacity-75">{track.duration}</span>
                  <svg className="w-4 h-4 text-purple-300" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={playlist.length > 0 ? 'mt-4' : ''}>
        <h4 className="text-white font-medium text-sm mb-2">Music Library</h4>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {allTracks.filter(t => !playlist.some(p => p.id === t.id)).map((track) => (
            <button
              key={track.id}
              onClick={() => handleSelect(track.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
                selectedMusic === track.id
                  ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                  : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
              }`}
            >
              <div className="flex items-center gap-3">
                {(track as any).coverImage ? (
                  <img
                    src={(track as any).coverImage}
                    alt={`${track.name} cover`}
                    className="w-10 h-10 rounded object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 bg-purple-500 rounded flex items-center justify-center flex-shrink-0">
                    {isPlaying === track.id ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                      </svg>
                    )}
                  </div>
                )}
                <div className="text-left flex-1 min-w-0">
                  <div className="font-medium truncate">{track.name}</div>
                  <div className="text-xs opacity-75 truncate">{track.artist}</div>
                  {(track as any).taggedArtists && (track as any).taggedArtists.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(track as any).taggedArtists.slice(0, 2).map((username: string) => (
                        <button
                          key={username}
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            window.location.href = `/profile?user=${username}`
                          }}
                          className="text-xs text-purple-300 active:text-purple-200 transition-colors underline"
                          title={`View @${username}'s profile`}
                        >
                          @{username}
                        </button>
                      ))}
                      {(track as any).taggedArtists.length > 2 && (
                        <span className="text-xs text-gray-400">+{(track as any).taggedArtists.length - 2}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs">{track.duration}</span>
                {/* Add to Playlist Button */}
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    // Add to playlist functionality
                    const saved = localStorage.getItem('artistcase-playlist')
                    const playlist: any[] = saved ? JSON.parse(saved) : []
                    if (!playlist.find((s: any) => s.id === track.id)) {
                      playlist.push({ ...track, source: 'playlist' })
                      localStorage.setItem('artistcase-playlist', JSON.stringify(playlist))
                      // Trigger storage event for other components
                      window.dispatchEvent(new Event('storage'))
                    }
                  }}
                  className="px-2 py-1 bg-purple-600 active:bg-purple-700 text-white rounded text-xs font-medium transition-colors flex items-center gap-1"
                  title="Add to Playlist"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MusicSelector
