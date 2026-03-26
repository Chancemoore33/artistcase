'use client'

import React, { useState, useEffect } from 'react'
import { isBlocked, blockUser, unblockUser } from '@/utils/moderation'

interface BlockUserButtonProps {
  username: string
  onBlocked?: () => void
  onUnblocked?: () => void
  variant?: 'button' | 'menu-item'
  className?: string
}

export default function BlockUserButton({
  username,
  onBlocked,
  onUnblocked,
  variant = 'button',
  className = '',
}: BlockUserButtonProps) {
  const [blocked, setBlocked] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    setBlocked(isBlocked(username))

    const handleBlockChange = () => {
      setBlocked(isBlocked(username))
    }

    window.addEventListener('user-blocked', handleBlockChange)
    window.addEventListener('user-unblocked', handleBlockChange)

    return () => {
      window.removeEventListener('user-blocked', handleBlockChange)
      window.removeEventListener('user-unblocked', handleBlockChange)
    }
  }, [username])

  const handleBlock = () => {
    if (blocked) {
      unblockUser(username)
      onUnblocked?.()
    } else {
      setShowConfirm(true)
    }
  }

  const confirmBlock = () => {
    blockUser(username)
    setShowConfirm(false)
    onBlocked?.()
  }

  const cancelBlock = () => {
    setShowConfirm(false)
  }

  if (showConfirm) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
        <div
          className="bg-purple-900 rounded-lg border border-purple-700 p-6 max-w-sm w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-white text-lg font-bold mb-2">Block @{username}?</h3>
          <p className="text-gray-300 text-sm mb-6">
            They won't be able to see your posts, message you, or find your profile. You can unblock them anytime.
          </p>
          <div className="flex gap-3">
            <button
              onClick={cancelBlock}
              className="flex-1 px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmBlock}
              className="flex-1 px-4 py-2 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors"
            >
              Block
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'menu-item') {
    return (
      <button
        onClick={handleBlock}
        className={`w-full text-left px-4 py-2 text-sm active:bg-purple-800 transition-colors ${
          blocked ? 'text-green-400' : 'text-red-400'
        } ${className}`}
      >
        {blocked ? (
          <>
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Unblock User
          </>
        ) : (
          <>
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
              />
            </svg>
            Block User
          </>
        )}
      </button>
    )
  }

  return (
    <button
      onClick={handleBlock}
      className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
        blocked
          ? 'bg-green-600 active:bg-green-700 text-white'
          : 'bg-red-600 active:bg-red-700 text-white'
      } ${className}`}
    >
      {blocked ? 'Unblock' : 'Block'}
    </button>
  )
}
