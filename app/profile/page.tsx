'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'
import VideoPlayer from '@/components/VideoPlayer'
import DeleteConfirmModal from '@/components/DeleteConfirmModal'
import { logger } from '@/utils/logger'
import { createNotification } from '@/utils/notifications'
import { saveWithRetry } from '@/utils/storageCleanup'

// Avoid Next.js prerender/export errors from `useSearchParams()`.
export const dynamic = 'force-dynamic'

export default function ProfilePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'posts' | 'clips' | 'liked'>('posts')
  const [userPosts, setUserPosts] = useState<any[]>([])
  const [savedClips, setSavedClips] = useState<any[]>([])
  const [likedVideos, setLikedVideos] = useState<any[]>([])
  const [userData, setUserData] = useState<any>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; type: 'post' | 'clip' | null; id: string | null }>({
    isOpen: false,
    type: null,
    id: null,
  })

  // Load user data and content
  useEffect(() => {
    try {
      // Load current user data
      const userStr = localStorage.getItem('artistcase-current-user')
      if (userStr) {
        setUserData(JSON.parse(userStr))
      } else {
        // Default user data
        setUserData({
          username: 'currentuser',
          displayName: 'You',
          avatar: '👤',
          bio: '',
          followers: 0,
          following: 0,
          totalLikes: 0,
        })
      }

      // Load user posts
      const postsStr = localStorage.getItem('artistcase-user-posts')
      if (postsStr) {
        const posts = JSON.parse(postsStr)
        setUserPosts(posts)
      }

      // Load saved clips
      const clipsStr = localStorage.getItem('artistcase-saved-clips')
      if (clipsStr) {
        const clips = JSON.parse(clipsStr)
        setSavedClips(clips)
      }

      // Load liked videos
      const likedStr = localStorage.getItem('artistcase-liked-videos')
      if (likedStr) {
        const liked = JSON.parse(likedStr)
        setLikedVideos(liked)
      }
    } catch (error) {
      logger.error('Failed to load profile data:', error)
    }
  }, [])

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const postsStr = localStorage.getItem('artistcase-user-posts')
        if (postsStr) {
          setUserPosts(JSON.parse(postsStr))
        }

        const clipsStr = localStorage.getItem('artistcase-saved-clips')
        if (clipsStr) {
          setSavedClips(JSON.parse(clipsStr))
        }

        const likedStr = localStorage.getItem('artistcase-liked-videos')
        if (likedStr) {
          setLikedVideos(JSON.parse(likedStr))
        }
      } catch (error) {
        logger.error('Failed to refresh profile data:', error)
      }
    }

    window.addEventListener('storage', handleStorageChange)
    const interval = setInterval(handleStorageChange, 1000)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const handleDeletePost = useCallback((postId: string) => {
    setDeleteModal({ isOpen: true, type: 'post', id: postId })
  }, [])

  const handleDeleteClip = useCallback((clipId: string) => {
    setDeleteModal({ isOpen: true, type: 'clip', id: clipId })
  }, [])

  const confirmDelete = useCallback(() => {
    if (!deleteModal.id || !deleteModal.type) return

    try {
      if (deleteModal.type === 'post') {
        // Delete from user posts
        const postsKey = 'artistcase-user-posts'
        const saved = localStorage.getItem(postsKey)
        if (saved) {
          const posts = JSON.parse(saved)
          const filtered = posts.filter((post: any) => post.id !== deleteModal.id)
          saveWithRetry(postsKey, filtered)
          setUserPosts(filtered)
          createNotification('Post deleted successfully', 'success')
        }
      } else if (deleteModal.type === 'clip') {
        // Delete from saved clips
        const clipsKey = 'artistcase-saved-clips'
        const saved = localStorage.getItem(clipsKey)
        if (saved) {
          const clips = JSON.parse(saved)
          const filtered = clips.filter((clip: any) => clip.id !== deleteModal.id)
          saveWithRetry(clipsKey, filtered)
          setSavedClips(filtered)
          createNotification('Clip deleted successfully', 'success')
        }
      }

      // Dispatch storage event to update other components
      window.dispatchEvent(new Event('storage'))
      setDeleteModal({ isOpen: false, type: null, id: null })
    } catch (error) {
      logger.error('Failed to delete:', error)
      createNotification('Failed to delete. Please try again.', 'error')
    }
  }, [deleteModal])

  if (!userData) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center" style={{ height: '100dvh' }}>
        <div className="text-white">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700 sticky top-0 z-40">
        <div className="w-full mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Profile</span>
            </div>
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
            >
              Home
            </button>
          </div>
        </div>
      </nav>

      <div className="w-full mx-auto px-4 py-6">
        {/* Profile Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 min-w-[80px] min-h-[80px] bg-purple-600 rounded-full flex items-center justify-center text-4xl">
              {userData.avatar || '👤'}
            </div>
            <div className="flex-1">
              <h1 className="text-white text-2xl font-bold">{userData.displayName || 'You'}</h1>
              <p className="text-gray-300 text-sm">@{userData.username}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mb-4">
            <div className="text-center">
              <div className="text-white text-lg font-bold">{formatNumber(userPosts.length)}</div>
              <div className="text-gray-300 text-xs">Posts</div>
            </div>
            <div className="text-center">
              <div className="text-white text-lg font-bold">{formatNumber(userData.followers || 0)}</div>
              <div className="text-gray-300 text-xs">Followers</div>
            </div>
            <div className="text-center">
              <div className="text-white text-lg font-bold">{formatNumber(userData.following || 0)}</div>
              <div className="text-gray-300 text-xs">Following</div>
            </div>
            <div className="text-center">
              <div className="text-white text-lg font-bold">{formatNumber(savedClips.length)}</div>
              <div className="text-gray-300 text-xs">Clips</div>
            </div>
          </div>

          {/* Bio */}
          {userData.bio && (
            <div className="mb-4">
              <p className="text-white text-sm">{userData.bio}</p>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b border-purple-700">
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'posts'
                ? 'text-white border-b-2 border-purple-400'
                : 'text-gray-400 active:text-white'
            }`}
          >
            Posts
          </button>
          <button
            onClick={() => setActiveTab('clips')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'clips'
                ? 'text-white border-b-2 border-purple-400'
                : 'text-gray-400 active:text-white'
            }`}
          >
            Clips
          </button>
          <button
            onClick={() => setActiveTab('liked')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'liked'
                ? 'text-white border-b-2 border-purple-400'
                : 'text-gray-400 active:text-white'
            }`}
          >
            Liked
          </button>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-3 gap-1">
          {activeTab === 'posts' && userPosts.map((post) => (
            <div
              key={post.id}
              className="relative aspect-[9/16] bg-black rounded overflow-hidden group"
            >
              <button
                onClick={() => router.push(`/?video=${post.id}`)}
                className="absolute inset-0 w-full h-full active:scale-95 transition-transform"
              >
                <img
                  src={post.thumbnail || post.src}
                  alt="Post thumbnail"
                  className="w-full h-full object-cover"
                />
                {post.type === 'video' && (
                  <div className="absolute top-2 right-2 bg-black bg-opacity-60 px-2 py-1 rounded text-white text-xs">
                    <svg className="w-4 h-4 inline" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                  </div>
                )}
              </button>
              {/* Delete Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeletePost(post.id)
                }}
                className="absolute top-2 left-2 p-2 bg-red-600 bg-opacity-80 active:bg-opacity-100 rounded-full opacity-0 group-active:opacity-100 transition-opacity z-10 touch-manipulation"
                title="Delete post"
                aria-label="Delete post"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}

          {activeTab === 'clips' && savedClips.map((clip) => (
            <div
              key={clip.id}
              className="relative aspect-[9/16] bg-black rounded overflow-hidden group"
            >
              <button
                onClick={() => router.push(`/?video=${clip.id}`)}
                className="absolute inset-0 w-full h-full active:scale-95 transition-transform"
              >
                <img
                  src={clip.thumbnail || clip.src}
                  alt="Clip thumbnail"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-purple-600 bg-opacity-80 px-2 py-1 rounded text-white text-xs font-bold">
                  CLIP
                </div>
                {clip.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2">
                    <p className="text-white text-xs truncate">{clip.caption}</p>
                  </div>
                )}
              </button>
              {/* Delete Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteClip(clip.id)
                }}
                className="absolute top-2 left-2 p-2 bg-red-600 bg-opacity-80 active:bg-opacity-100 rounded-full opacity-0 group-active:opacity-100 transition-opacity z-10 touch-manipulation"
                title="Delete clip"
                aria-label="Delete clip"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}

          {activeTab === 'liked' && likedVideos.map((video) => (
            <button
              key={video.id}
              onClick={() => router.push(`/?video=${video.id}`)}
              className="relative aspect-[9/16] bg-black rounded overflow-hidden active:scale-95 transition-transform"
            >
              <img
                src={video.thumbnail || video.src}
                alt="Liked video thumbnail"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 bg-red-600 bg-opacity-80 px-2 py-1 rounded text-white text-xs">
                ❤️
              </div>
            </button>
          ))}
        </div>

        {/* Empty States */}
        {activeTab === 'posts' && userPosts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-300 mb-4">No posts yet</p>
            <button
              onClick={() => router.push('/upload')}
              className="px-6 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
            >
              Create Your First Post
            </button>
          </div>
        )}

        {activeTab === 'clips' && savedClips.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-300 mb-4">No saved clips yet</p>
            <button
              onClick={() => router.push('/clip')}
              className="px-6 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
            >
              Create a Clip
            </button>
          </div>
        )}

        {activeTab === 'liked' && likedVideos.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-300 mb-4">No liked videos yet</p>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
            >
              Discover Videos
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, type: null, id: null })}
        onConfirm={confirmDelete}
        title={deleteModal.type === 'post' ? 'Delete Post' : 'Delete Clip'}
        message={deleteModal.type === 'post' 
          ? 'Are you sure you want to delete this post? This action cannot be undone.'
          : 'Are you sure you want to delete this clip? This action cannot be undone.'}
        itemType={deleteModal.type || 'item'}
      />
    </div>
  )
}
