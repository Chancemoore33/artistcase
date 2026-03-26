'use client'

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import nextDynamic from 'next/dynamic'
import Logo from '@/components/Logo'
import NotificationCenter from '@/components/NotificationCenter'
import { search, getTrendingHashtags, getPopularSongs, getSuggestedUsers, SearchUser, SearchSong, SearchHashtag } from '@/utils/search'
import { isFollowing, toggleFollow } from '@/utils/following'
import UserActionMenu from '@/components/UserActionMenu'
import { getBlockedUsers } from '@/utils/moderation'

// Avoid Next.js prerender/export errors from `useSearchParams()`.
export const dynamic = 'force-dynamic'

// Lazy load components for better performance
const UserCard: React.FC<{ user: SearchUser; onClick: () => void }> = React.memo(({ user, onClick }) => {
  const [following, setFollowing] = useState(isFollowing(user.username))
  
  const handleFollowToggle = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const newFollowing = toggleFollow(user.username)
    setFollowing(newFollowing)
  }, [user.username])
  
  useEffect(() => {
    const handleFollowingChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ username: string; action: string }>
      if (customEvent.detail.username === user.username) {
        setFollowing(customEvent.detail.action === 'follow')
      }
    }
    
    window.addEventListener('following-changed', handleFollowingChange)
    return () => {
      window.removeEventListener('following-changed', handleFollowingChange)
    }
  }, [user.username])
  
  return (
  <div
    onClick={onClick}
    className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-4  active:bg-opacity-70 transition-all active:scale-95"
  >
    <div className="flex items-center gap-4">
      <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-2xl flex-shrink-0">
        {user.avatar}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onClick()
            }}
            className="text-white font-bold text-lg active:text-purple-300 transition-colors  underline"
            title={`View @${user.username}'s profile`}
          >
            @{user.username}
          </button>
          {user.isVerified && (
            <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </div>
        <p className="text-gray-300 text-sm mb-2">{user.displayName}</p>
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <span>{user.followers.toLocaleString()} followers</span>
          <span>{user.posts} posts</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <UserActionMenu username={user.username} />
        <button
          onClick={handleFollowToggle}
          className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
            following
              ? 'bg-white bg-opacity-10 active:bg-opacity-20 text-gray-300'
              : 'bg-purple-600 active:bg-purple-700 text-white'
          }`}
        >
          {following ? 'Following' : 'Follow'}
        </button>
      </div>
    </div>
  </div>
  )
})

UserCard.displayName = 'UserCard'

const SongCard: React.FC<{ song: SearchSong & { coverImage?: string; taggedArtists?: string[] }; onClick: () => void }> = React.memo(({ song, onClick }) => {
  const router = useRouter()
  
  return (
    <div
      onClick={onClick}
      className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-4  active:bg-opacity-70 transition-all active:scale-95"
    >
      <div className="flex items-center gap-4">
        {song.coverImage ? (
          <div className="relative w-16 h-16 rounded-lg object-cover flex-shrink-0">
            <img
              src={song.coverImage}
              alt={`${song.name} cover`}
              className="w-16 h-16 rounded-lg object-cover"
            />
            {/* Logo Watermark on Song Cover */}
            <div className="absolute top-1 right-1 opacity-90">
              <Logo size={20} />
            </div>
          </div>
        ) : (
          <div className="w-16 h-16 bg-purple-600 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">
            🎵
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-white font-bold text-lg mb-1 truncate">{song.name}</p>
          <p className="text-gray-300 text-sm mb-2 truncate">{song.artist}</p>
          {song.taggedArtists && song.taggedArtists.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {song.taggedArtists.slice(0, 3).map((username) => (
                <button
                  key={username}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    router.push(`/profile?user=${username}`)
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
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span>{song.plays.toLocaleString()} plays</span>
            {song.genre && <span>{song.genre}</span>}
            <span>{song.duration}</span>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            // Play logic here
          }}
          className="w-12 h-12 bg-purple-600 active:bg-purple-700 text-white rounded-full flex items-center justify-center transition-colors"
        >
          <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 20 20">
            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
          </svg>
        </button>
      </div>
    </div>
  )
})

SongCard.displayName = 'SongCard'

UserCard.displayName = 'UserCard'

const HashtagCard = React.memo(({ hashtag, onClick }: { hashtag: SearchHashtag; onClick: () => void }) => (
  <div
    onClick={onClick}
    className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-4  active:bg-opacity-70 transition-all active:scale-95"
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-xl flex-shrink-0">
          #
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-white font-bold text-lg">#{hashtag.tag}</span>
            {hashtag.trending && (
              <span className="px-2 py-1 bg-red-600 text-white text-xs rounded-full font-medium">
                Trending
              </span>
            )}
          </div>
          <p className="text-gray-400 text-sm">{hashtag.posts.toLocaleString()} posts</p>
        </div>
      </div>
      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </div>
  </div>
))

HashtagCard.displayName = 'HashtagCard'

export default function SearchPage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'users' | 'songs' | 'hashtags'>('all')
  const [blockedUsers, setBlockedUsers] = useState<string[]>([])
  const [searchResults, setSearchResults] = useState({
    users: [] as SearchUser[],
    songs: [] as SearchSong[],
    hashtags: [] as SearchHashtag[],
  })
  
  // Load blocked users and filter them from search results
  useEffect(() => {
    const loadBlocked = () => {
      setBlockedUsers(getBlockedUsers())
    }
    
    loadBlocked()
    
    const handleBlockChange = () => {
      loadBlocked()
    }
    
    window.addEventListener('user-blocked', handleBlockChange)
    window.addEventListener('user-unblocked', handleBlockChange)
    // Reduced polling interval from 1s to 5s for better mobile performance
    const interval = setInterval(loadBlocked, 5000)
    
    return () => {
      window.removeEventListener('user-blocked', handleBlockChange)
      window.removeEventListener('user-unblocked', handleBlockChange)
      clearInterval(interval)
    }
  }, [])

  // Get query from URL params
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const urlQuery = params.get('q') || ''
      setQuery(urlQuery)
      if (urlQuery) {
        const results = search(urlQuery)
        setSearchResults(results)
      }
    } catch {
      // no-op
    }
  }, [])

  // Debounced search for performance - faster on mobile (150ms)
  const debouncedSearchRef = useRef<NodeJS.Timeout | null>(null)
  
  const handleSearch = useCallback((searchQuery: string) => {
    setQuery(searchQuery)
    
    // Clear previous timeout
    if (debouncedSearchRef.current) {
      clearTimeout(debouncedSearchRef.current)
    }
    
    // Set new timeout for faster mobile search (150ms)
    debouncedSearchRef.current = setTimeout(() => {
      if (searchQuery.trim()) {
        const results = search(searchQuery)
        setSearchResults(results)
        // Save to search history
        try {
          const history = JSON.parse(localStorage.getItem('artistcase-search-history') || '[]')
          const newHistory = [searchQuery.trim(), ...history.filter((q: string) => q !== searchQuery.trim())].slice(0, 10)
          localStorage.setItem('artistcase-search-history', JSON.stringify(newHistory))
          setSearchHistory(newHistory)
        } catch (e) {
          // Ignore storage errors
        }
      } else {
        setSearchResults({ users: [], songs: [], hashtags: [] })
      }
    }, 150) // Faster debounce for mobile (150ms instead of 300ms)
  }, [])

  const hasResults = useMemo(
    () =>
      searchResults.users.length > 0 ||
      searchResults.songs.length > 0 ||
      searchResults.hashtags.length > 0,
    [searchResults]
  )

  const trendingHashtags = useMemo(() => getTrendingHashtags(), [])
  const popularSongs = useMemo(() => getPopularSongs(), [])
  const suggestedUsers = useMemo(() => getSuggestedUsers(), [])
  
  // Search history
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  
  useEffect(() => {
    try {
      const history = JSON.parse(localStorage.getItem('artistcase-search-history') || '[]')
      setSearchHistory(history)
    } catch (e) {
      setSearchHistory([])
    }
  }, [])
  
  // Quick search suggestions based on current query
  const quickSuggestions = useMemo(() => {
    if (!query.trim() || query.length < 2) return []
    const lowerQuery = query.toLowerCase()
    const suggestions: Array<{ type: 'user' | 'song' | 'hashtag'; text: string; value: string }> = []
    
    // User suggestions
    suggestedUsers
      .filter(u => !blockedUsers.includes(u.username))
      .slice(0, 3)
      .forEach(user => {
        if (user.username.toLowerCase().includes(lowerQuery) || user.displayName.toLowerCase().includes(lowerQuery)) {
          suggestions.push({ type: 'user', text: `@${user.username}`, value: user.username })
        }
      })
    
    // Hashtag suggestions
    trendingHashtags.slice(0, 3).forEach(tag => {
      if (tag.tag.toLowerCase().includes(lowerQuery)) {
        suggestions.push({ type: 'hashtag', text: `#${tag.tag}`, value: tag.tag })
      }
    })
    
    // Song suggestions
    popularSongs.slice(0, 2).forEach(song => {
      if (song.name.toLowerCase().includes(lowerQuery) || song.artist.toLowerCase().includes(lowerQuery)) {
        suggestions.push({ type: 'song', text: `${song.name} - ${song.artist}`, value: song.name })
      }
    })
    
    return suggestions.slice(0, 5)
  }, [query, suggestedUsers, trendingHashtags, popularSongs, blockedUsers])

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700 sticky top-0 z-40">
        <div className="px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 " onClick={() => router.push('/')}>
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Search</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push('/')}
                className="px-3 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors text-sm"
              >
                Feed
              </button>
              <button
                onClick={() => router.push('/profile')}
                className="px-3 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors text-sm"
              >
                Case
              </button>
              <NotificationCenter />
            </div>
          </div>
        </div>
      </nav>

      <div className="px-4 py-4">
        {/* Mobile Search Bar - Fast & Accessible */}
        <div className="mb-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                handleSearch(e.target.value)
              }}
              placeholder="Search users, songs, hashtags, posts..."
              autoFocus={true}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full pl-12 pr-12 py-4 bg-white bg-opacity-10 border-2 border-purple-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 text-base touch-manipulation"
              style={{ fontSize: '16px' }} // Prevent iOS zoom
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setSearchResults({ users: [], songs: [], hashtags: [] })
                }}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 active:text-white transition-colors touch-manipulation"
                aria-label="Clear search"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          
          {/* Quick Suggestions - Real-time as user types */}
          {query.trim() && query.length >= 2 && quickSuggestions.length > 0 && (
            <div className="mt-2 bg-purple-900 bg-opacity-80 backdrop-blur-md rounded-lg border border-purple-700 p-2 max-h-64 overflow-y-auto">
              {quickSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(suggestion.value)
                    const results = search(suggestion.value)
                    setSearchResults(results)
                    if (suggestion.type === 'user') setActiveTab('users')
                    else if (suggestion.type === 'song') setActiveTab('songs')
                    else if (suggestion.type === 'hashtag') setActiveTab('hashtags')
                  }}
                  className="w-full text-left px-4 py-3 rounded-lg active:bg-purple-800 active:bg-opacity-50 transition-colors touch-manipulation"
                >
                  <div className="flex items-center gap-3">
                    {suggestion.type === 'user' && (
                      <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                    {suggestion.type === 'hashtag' && (
                      <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                    )}
                    {suggestion.type === 'song' && (
                      <svg className="w-5 h-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                      </svg>
                    )}
                    <span className="text-white font-medium">{suggestion.text}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Quick Access Buttons - Fast Search */}
        {!query.trim() && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => {
                setQuery('trending')
                handleSearch('trending')
                setActiveTab('hashtags')
              }}
              className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-full text-sm font-medium transition-colors touch-manipulation"
            >
              🔥 Trending
            </button>
            <button
              onClick={() => {
                setQuery('music')
                handleSearch('music')
                setActiveTab('songs')
              }}
              className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-full text-sm font-medium transition-colors touch-manipulation"
            >
              🎵 Music
            </button>
            <button
              onClick={() => {
                setQuery('art')
                handleSearch('art')
                setActiveTab('hashtags')
              }}
              className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-full text-sm font-medium transition-colors touch-manipulation"
            >
              🎨 Art
            </button>
            <button
              onClick={() => {
                setQuery('photography')
                handleSearch('photography')
                setActiveTab('hashtags')
              }}
              className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-full text-sm font-medium transition-colors touch-manipulation"
            >
              📸 Photography
            </button>
          </div>
        )}
        
        {/* Recent Searches */}
        {!query.trim() && searchHistory.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-white">Recent Searches</h3>
              <button
                onClick={() => {
                  localStorage.removeItem('artistcase-search-history')
                  setSearchHistory([])
                }}
                className="text-purple-300 active:text-purple-200 text-sm font-medium transition-colors touch-manipulation"
              >
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {searchHistory.slice(0, 8).map((term, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(term)
                    handleSearch(term)
                  }}
                  className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-full text-sm font-medium transition-colors touch-manipulation"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {!query.trim() ? (
          // Default view - show trending/suggested content
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Trending Hashtags</h2>
              <div className="grid grid-cols-1 gap-4">
                {trendingHashtags.slice(0, 6).map((hashtag) => (
                  <HashtagCard
                    key={hashtag.id}
                    hashtag={hashtag}
                    onClick={() => {
                      setQuery(`#${hashtag.tag}`)
                      const results = search(hashtag.tag)
                      setSearchResults(results)
                      setActiveTab('hashtags')
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Popular Songs</h2>
              <div className="grid grid-cols-1 gap-4">
                {popularSongs.slice(0, 6).map((song) => (
                  <SongCard
                    key={song.id}
                    song={song}
                    onClick={() => {
                      setQuery(song.name)
                      const results = search(song.name)
                      setSearchResults(results)
                      setActiveTab('songs')
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Suggested Users</h2>
              <div className="grid grid-cols-1 gap-4">
                {suggestedUsers.filter(u => !blockedUsers.includes(u.username)).slice(0, 6).map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    onClick={() => router.push(`/profile?user=${user.username}`)}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          // Search results view
          <>
            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'all'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
                }`}
              >
                All ({searchResults.users.length + searchResults.songs.length + searchResults.hashtags.length})
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'users'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
                }`}
              >
                Users ({searchResults.users.length})
              </button>
              <button
                onClick={() => setActiveTab('songs')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'songs'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
                }`}
              >
                Songs ({searchResults.songs.length})
              </button>
              <button
                onClick={() => setActiveTab('hashtags')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'hashtags'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
                }`}
              >
                Hashtags ({searchResults.hashtags.length})
              </button>
            </div>

            {/* Search Results */}
            {!hasResults ? (
              <div className="text-center py-12">
                <svg
                  className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-50"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <p className="text-gray-400 text-lg mb-2">No results found</p>
                <p className="text-gray-500 text-sm">Try searching for users, songs, or hashtags</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Users */}
                {(activeTab === 'all' || activeTab === 'users') && searchResults.users.filter(u => !blockedUsers.includes(u.username)).length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Users</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {searchResults.users.filter(u => !blockedUsers.includes(u.username)).map((user) => (
                        <UserCard
                          key={user.id}
                          user={user}
                          onClick={() => router.push(`/profile?user=${user.username}`)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Songs */}
                {(activeTab === 'all' || activeTab === 'songs') && searchResults.songs.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Songs</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {searchResults.songs.map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          onClick={() => {
                            // Navigate to song or add to playlist
                            router.push(`/playlist?song=${song.id}`)
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Hashtags */}
                {(activeTab === 'all' || activeTab === 'hashtags') && searchResults.hashtags.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Hashtags</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {searchResults.hashtags.map((hashtag) => (
                        <HashtagCard
                          key={hashtag.id}
                          hashtag={hashtag}
                          onClick={() => {
                            // Navigate to hashtag page or filter by hashtag
                            router.push(`/search?q=%23${hashtag.tag}`)
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  )
}
