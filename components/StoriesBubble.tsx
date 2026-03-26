'use client'

import React from 'react'
import Logo from './Logo'

interface StoriesBubbleProps {
  username: string
  avatar: string
  hasNewStory: boolean
  isActive: boolean
  onClick: () => void
}

const StoriesBubble: React.FC<StoriesBubbleProps> = ({
  username,
  avatar,
  hasNewStory,
  isActive,
  onClick,
}) => {
  return (
    <div className="flex flex-col items-center gap-2 " onClick={onClick}>
      <div className="relative">
        {/* Status ring */}
        <div
          className={`absolute inset-0 rounded-full ${
            hasNewStory
              ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 animate-pulse'
              : isActive
              ? 'bg-gradient-to-r from-green-400 to-green-500'
              : 'bg-gray-600'
          } p-0.5`}
        >
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-full w-full h-full" />
        </div>
        
        {/* Avatar */}
        <div className="relative w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-2xl border-2 border-purple-900">
          {avatar}
        </div>
        
        {/* Active indicator */}
        {isActive && (
          <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-purple-900" />
        )}
      </div>
      
      {/* Username */}
      <span className="text-xs text-white font-medium max-w-[70px] truncate">
        {username}
      </span>
    </div>
  )
}

export default StoriesBubble
