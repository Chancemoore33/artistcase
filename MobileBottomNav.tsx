'use client'

import React, { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Logo from './Logo'
import CreateMenu from './CreateMenu'

export default function MobileBottomNav() {
  const router = useRouter()
  const pathname = usePathname()
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false)

  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/'
    }
    return pathname.startsWith(path)
  }

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-purple-900 bg-opacity-95 backdrop-blur-md border-t border-purple-700" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        <div className="flex items-center justify-around h-16 px-2">
          {/* Home */}
          <button
            onClick={() => router.push('/')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
              isActive('/') ? 'text-purple-300' : 'text-gray-400'
            }`}
            aria-label="Home"
          >
            <svg
              className="w-6 h-6 mb-1"
              fill={isActive('/') ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="text-xs font-medium">Home</span>
          </button>

          {/* Chat */}
          <button
            onClick={() => router.push('/messages')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
              isActive('/messages') ? 'text-purple-300' : 'text-gray-400'
            }`}
            aria-label="Chat"
          >
            <svg
              className="w-6 h-6 mb-1"
              fill={isActive('/messages') ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <span className="text-xs font-medium">Chat</span>
          </button>

          {/* Center Logo Button - Create */}
          <div className="flex-shrink-0 -mt-8">
            <button
              onClick={() => setIsCreateMenuOpen(true)}
              className="w-16 h-16 bg-gradient-to-br from-purple-500 via-purple-600 to-pink-500 rounded-full flex items-center justify-center shadow-2xl active:scale-95 transition-transform touch-manipulation border-4 border-white"
              aria-label="Create"
            >
              <Logo size={32} className="text-white" />
            </button>
          </div>

          {/* Liked Posts */}
          <button
            onClick={() => router.push('/liked')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
              isActive('/liked') ? 'text-purple-300' : 'text-gray-400'
            }`}
            aria-label="Liked Posts"
          >
            <svg
              className="w-6 h-6 mb-1"
              fill={isActive('/liked') ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span className="text-xs font-medium">Liked</span>
          </button>

          {/* Profile */}
          <button
            onClick={() => router.push('/profile')}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
              isActive('/profile') ? 'text-purple-300' : 'text-gray-400'
            }`}
            aria-label="Profile"
          >
            <svg
              className="w-6 h-6 mb-1"
              fill={isActive('/profile') ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="text-xs font-medium">Profile</span>
          </button>
        </div>
      </nav>

      {/* Create Menu */}
      <CreateMenu isOpen={isCreateMenuOpen} onClose={() => setIsCreateMenuOpen(false)} />
    </>
  )
}