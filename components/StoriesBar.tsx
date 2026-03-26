'use client'

import React, { useState, memo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import StoriesBubble from './StoriesBubble'
import StoryViewer from './StoryViewer'

interface Story {
  id: string
  username: string
  avatar: string
  media: string
  type: 'image' | 'video'
  timestamp: Date
  tags?: string[]
  mentions?: string[]
  music?: {
    name: string
    artist: string
  }
}

interface UserStory {
  username: string
  avatar: string
  isActive: boolean
  hasNewStory: boolean
  stories: Story[]
}

interface StoriesBarProps {
  userStories: UserStory[]
}

const StoriesBar: React.FC<StoriesBarProps> = memo(({ userStories }) => {
  const router = useRouter()
  const [selectedUserIndex, setSelectedUserIndex] = useState<number | null>(null)
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0)

  const handleBubbleClick = useCallback((index: number) => {
    setSelectedUserIndex(index)
    setCurrentStoryIndex(0)
  }, [])

  const handleClose = useCallback(() => {
    setSelectedUserIndex(null)
    setCurrentStoryIndex(0)
  }, [])

  const handleNext = () => {
    if (selectedUserIndex === null) return

    const userStoriesList = userStories[selectedUserIndex].stories
    if (currentStoryIndex < userStoriesList.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1)
    } else {
      // Move to next user
      if (selectedUserIndex < userStories.length - 1) {
        setSelectedUserIndex(selectedUserIndex + 1)
        setCurrentStoryIndex(0)
      } else {
        handleClose()
      }
    }
  }

  const handlePrevious = () => {
    if (selectedUserIndex === null) return

    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1)
    } else {
      // Move to previous user
      if (selectedUserIndex > 0) {
        setSelectedUserIndex(selectedUserIndex - 1)
        const prevUserStories = userStories[selectedUserIndex - 1].stories
        setCurrentStoryIndex(prevUserStories.length - 1)
      }
    }
  }

  const selectedUser = selectedUserIndex !== null ? userStories[selectedUserIndex] : null

  return (
    <>
      <div className="w-full overflow-x-auto pb-4">
        <div className="flex gap-4 px-4">
          {/* Your Story */}
          <div
            className="flex flex-col items-center gap-2 "
            onClick={() => router.push('/stories/create')}
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 p-0.5">
                <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-full w-full h-full" />
              </div>
              <div className="relative w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-2xl border-2 border-purple-900">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              </div>
            </div>
            <span className="text-xs text-white font-medium">Your Story</span>
          </div>

          {/* Other users' stories */}
          {userStories.map((userStory, index) => (
            <StoriesBubble
              key={userStory.username}
              username={userStory.username}
              avatar={userStory.avatar}
              hasNewStory={userStory.hasNewStory}
              isActive={userStory.isActive}
              onClick={() => handleBubbleClick(index)}
            />
          ))}
        </div>
      </div>

      {/* Story Viewer */}
      {selectedUser && (
        <StoryViewer
          stories={selectedUser.stories}
          currentIndex={currentStoryIndex}
          onClose={handleClose}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      )}
    </>
  )
})

StoriesBar.displayName = 'StoriesBar'

export default StoriesBar
