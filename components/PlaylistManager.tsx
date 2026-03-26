'use client'

import React, { useState, useEffect } from 'react'
import MusicUpload from './MusicUpload'
import Logo from './Logo'

export interface PlaylistSong {
  id: string
  name: string
  artist: string
  duration: string
  source: 'library' | 'playlist'
  coverImage?: string // Base64 or URL to song cover image
  taggedArtists?: string[] // Array of usernames of tagged artists
}

interface PlaylistManagerProps {
  onPlaylistChange?: (playlist: PlaylistSong[]) => void
}

const PlaylistManager: React.FC<PlaylistManagerProps> = ({ onPlaylistChange }) => {
  const [playlist, setPlaylist] = useState<PlaylistSong[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [showUpload, setShowUpload] = useState(false)

  // Load playlist from localStorage on mount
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
  }, [])

  // Save playlist to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('artistcase-playlist', JSON.stringify(playlist))
    onPlaylistChange?.(playlist)
  }, [playlist, onPlaylistChange])

  // Listen for playlist updates from other components
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('artistcase-playlist')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          setPlaylist(parsed)
        } catch (e) {
          // Failed to load playlist - will retry
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    const interval = setInterval(handleStorageChange, 500)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  const handleUploadComplete = (song: PlaylistSong) => {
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

  const addToPlaylist = (song: PlaylistSong) => {
    if (!playlist.find((s) => s.id === song.id)) {
      setPlaylist([...playlist, { ...song, source: 'playlist' }])
    }
  }

  const removeFromPlaylist = (songId: string) => {
    setPlaylist(playlist.filter((s) => s.id !== songId))
  }

  const librarySongs: PlaylistSong[] = [
    { id: '1', name: 'Upbeat Pop', artist: 'Artist 1', duration: '0:30', source: 'library' },
    { id: '2', name: 'Chill Vibes', artist: 'Artist 2', duration: '0:30', source: 'library' },
    { id: '3', name: 'Electronic Beat', artist: 'Artist 3', duration: '0:30', source: 'library' },
    { id: '4', name: 'Hip Hop Flow', artist: 'Artist 4', duration: '0:30', source: 'library' },
    { id: '5', name: 'Rock Anthem', artist: 'Artist 5', duration: '0:30', source: 'library' },
    { id: '6', name: 'Jazz Lounge', artist: 'Artist 6', duration: '0:30', source: 'library' },
  ]

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
        </svg>
        <span>My Playlist ({playlist.length})</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full right-0 mt-2 w-96 bg-purple-900 bg-opacity-95 backdrop-blur-md rounded-lg border border-purple-700 shadow-2xl z-50 max-h-[600px] flex flex-col">
            <div className="p-4 border-b border-purple-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-bold text-lg">My Playlist</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 active:text-white"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Upload Music Section */}
              <div className="mb-4">
                <button
                  onClick={() => setShowUpload(!showUpload)}
                  className="w-full px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 active:from-pink-700 active:to-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  {showUpload ? 'Hide Upload' : 'Upload Your Music'}
                </button>
                {showUpload && (
                  <div className="mt-3">
                    <MusicUpload onUploadComplete={handleUploadComplete} />
                  </div>
                )}
              </div>

              {/* Library Songs */}
              <div className="mb-4">
                <h4 className="text-white font-semibold mb-2 text-sm">Music Library</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {librarySongs.map((song) => {
                    const inPlaylist = playlist.some((s) => s.id === song.id)
                    return (
                      <div
                        key={song.id}
                        className="flex items-center justify-between p-2 bg-white bg-opacity-5 rounded-lg active:bg-opacity-10 transition-colors"
                      >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {song.coverImage ? (
                          <img
                            src={song.coverImage}
                            alt={`${song.name} cover`}
                            className="w-8 h-8 rounded object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-purple-500 rounded flex items-center justify-center flex-shrink-0">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                            </svg>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-white text-sm font-medium truncate">{song.name}</div>
                          <div className="text-gray-400 text-xs truncate">{song.artist}</div>
                          {song.taggedArtists && song.taggedArtists.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {song.taggedArtists.slice(0, 2).map((username) => (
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
                              {song.taggedArtists.length > 2 && (
                                <span className="text-xs text-gray-500">+{song.taggedArtists.length - 2}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                        <button
                          onClick={() => {
                            if (inPlaylist) {
                              removeFromPlaylist(song.id)
                            } else {
                              addToPlaylist(song)
                            }
                          }}
                          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                            inPlaylist
                              ? 'bg-red-600 active:bg-red-700 text-white'
                              : 'bg-purple-600 active:bg-purple-700 text-white'
                          }`}
                        >
                          {inPlaylist ? 'Remove' : 'Add'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Saved Playlist */}
            <div className="flex-1 overflow-y-auto p-4">
              <h4 className="text-white font-semibold mb-3 text-sm">Saved Songs ({playlist.length})</h4>
              {playlist.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                  <p className="text-sm">No songs in playlist yet</p>
                  <p className="text-xs mt-1">Add songs from the library above</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {playlist.map((song) => (
                    <div
                      key={song.id}
                      className="flex items-center justify-between p-3 bg-white bg-opacity-10 rounded-lg active:bg-opacity-20 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {song.coverImage ? (
                          <div className="relative w-10 h-10 rounded object-cover flex-shrink-0">
                            <img
                              src={song.coverImage}
                              alt={`${song.name} cover`}
                              className="w-10 h-10 rounded object-cover"
                            />
                            {/* Logo Watermark on Song Cover */}
                            <div className="absolute bottom-0 right-0 opacity-90">
                              <Logo size={16} />
                            </div>
                          </div>
                        ) : (
                          <div className="w-10 h-10 bg-purple-500 rounded flex items-center justify-center flex-shrink-0">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                            </svg>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-white font-medium truncate">{song.name}</div>
                          <div className="text-gray-300 text-xs truncate">{song.artist}</div>
                          {song.taggedArtists && song.taggedArtists.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {song.taggedArtists.slice(0, 3).map((username) => (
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
                              {song.taggedArtists.length > 3 && (
                                <span className="text-xs text-gray-500">+{song.taggedArtists.length - 3}</span>
                              )}
                            </div>
                          )}
                        </div>
                        <span className="text-gray-400 text-xs flex-shrink-0">{song.duration}</span>
                      </div>
                      <button
                        onClick={() => removeFromPlaylist(song.id)}
                        className="ml-3 text-red-400 active:text-red-300 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default PlaylistManager
