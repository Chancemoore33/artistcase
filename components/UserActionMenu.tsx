'use client'

import React, { useState, useRef, useEffect } from 'react'
import ReportUserModal from './ReportUserModal'
import BlockUserButton from './BlockUserButton'
import ShareToStoryModal from './ShareToStoryModal'

interface UserActionMenuProps {
  username: string
  isOwnProfile?: boolean
  className?: string
  postData?: {
    id: string
    src: string
    username: string
    thumbnail?: string
    type: 'video' | 'image'
    music?: { name: string; artist: string }
  }
}

export default function UserActionMenu({ username, isOwnProfile = false, className = '', postData }: UserActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showReportModal, setShowReportModal] = useState(false)
  const [showShareToStory, setShowShareToStory] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  if (isOwnProfile) return null

  return (
    <>
      <div className={`relative ${className}`} ref={menuRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-gray-400 active:text-white transition-colors rounded-full active:bg-white active:bg-opacity-10"
          aria-label="More options"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-purple-900 border border-purple-700 rounded-lg shadow-lg z-50 overflow-hidden">
            {postData && (
              <button
                onClick={() => {
                  setShowShareToStory(true)
                  setIsOpen(false)
                }}
                className="w-full text-left px-4 py-2 text-sm text-purple-300 active:bg-purple-800 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Share to Story
              </button>
            )}
            <button
              onClick={() => {
                setShowReportModal(true)
                setIsOpen(false)
              }}
              className="w-full text-left px-4 py-2 text-sm text-red-400 active:bg-purple-800 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              Report User
            </button>
            <BlockUserButton
              username={username}
              variant="menu-item"
              onBlocked={() => setIsOpen(false)}
              onUnblocked={() => setIsOpen(false)}
            />
          </div>
        )}
      </div>

      <ReportUserModal
        username={username}
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onReported={() => setShowReportModal(false)}
      />

      {postData && (
        <ShareToStoryModal
          post={postData}
          isOpen={showShareToStory}
          onClose={() => setShowShareToStory(false)}
          onShared={() => setShowShareToStory(false)}
        />
      )}
    </>
  )
}
