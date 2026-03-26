'use client'

import React, { memo, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import MentionLink from './MentionLink'

interface ChatMessageProps {
  username: string
  message: string
  timestamp?: Date
  type?: string
  emoji?: string
  storyId?: string
  storyMedia?: string
}

const ChatMessage: React.FC<ChatMessageProps> = memo(({ username, message, timestamp, type, emoji, storyId, storyMedia }) => {
  const router = useRouter()
  
  // Handle story reaction messages
  if (type === 'story_reaction' && emoji) {
    return (
      <div className="twitch-chat mb-2 px-2 py-1 active:bg-white active:bg-opacity-5 rounded transition-colors">
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            if (username !== 'You') {
              router.push(`/profile?user=${username}`)
            }
          }}
          className="font-bold text-purple-300 mr-2 active:text-purple-200 transition-colors  underline"
          title={username !== 'You' ? `View @${username}'s profile` : undefined}
        >
          {username}:
        </button>
        <span className="text-white flex items-center gap-2">
          <span className="text-2xl">{emoji}</span>
          <span className="text-sm opacity-75">reacted to your story</span>
          {storyMedia && (
            <div className="w-12 h-12 rounded-lg overflow-hidden ml-2 border-2 border-purple-500">
              {storyMedia.includes('video') ? (
                <video src={storyMedia} className="w-full h-full object-cover" muted />
              ) : (
                <img src={storyMedia} alt="Story" className="w-full h-full object-cover" />
              )}
            </div>
          )}
        </span>
        {timestamp && (
          <span className="text-gray-400 text-xs ml-2">
            {timestamp instanceof Date ? timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
    )
  }

  // Split message into parts - separate mentions from regular words
  const parts = useMemo(() => {
    const mentionRegex = /@([a-zA-Z0-9_.]+)/g
    const result: Array<{ type: 'text' | 'mention'; content: string }> = []
    let lastIndex = 0
    let match

    while ((match = mentionRegex.exec(message)) !== null) {
      // Add text before mention
      if (match.index > lastIndex) {
        const textBefore = message.substring(lastIndex, match.index)
        textBefore.split(' ').forEach((word, i, arr) => {
          if (word.trim()) {
            result.push({ type: 'text', content: word + (i < arr.length - 1 ? ' ' : '') })
          } else if (i < arr.length - 1) {
            result.push({ type: 'text', content: ' ' })
          }
        })
      }

      // Add mention
      result.push({ type: 'mention', content: match[0] })
      lastIndex = match.index + match[0].length
    }

    // Add remaining text
    if (lastIndex < message.length) {
      const remainingText = message.substring(lastIndex)
      remainingText.split(' ').forEach((word, i, arr) => {
        if (word.trim()) {
          result.push({ type: 'text', content: word + (i < arr.length - 1 ? ' ' : '') })
        } else if (i < arr.length - 1) {
          result.push({ type: 'text', content: ' ' })
        }
      })
    }

    // If no mentions, return simple word split
    if (result.length === 0) {
      return message.split(' ').map(word => ({ type: 'text' as const, content: word }))
    }

    return result
  }, [message])

  const getRandomColor = useMemo(
    () => (index: number) => {
      const colors = [
        'bg-red-500',
        'bg-blue-500',
        'bg-green-500',
        'bg-yellow-500',
        'bg-pink-500',
        'bg-purple-500',
        'bg-cyan-500',
        'bg-orange-500',
      ]
      return colors[index % colors.length]
    },
    []
  )

  return (
    <div className="twitch-chat mb-2 px-2 py-1 active:bg-white active:bg-opacity-5 rounded transition-colors">
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (username !== 'You') {
            router.push(`/profile?user=${username}`)
          }
        }}
        className="font-bold text-purple-300 mr-2 active:text-purple-200 transition-colors  underline"
        title={username !== 'You' ? `View @${username}'s profile` : undefined}
      >
        {username}:
      </button>
      <span className="text-white">
        {parts.map((part, index) => {
          if (part.type === 'mention') {
            return (
              <MentionLink
                key={index}
                text={part.content}
                mentionClassName="chat-word bg-purple-500 text-white px-1 rounded"
              />
            )
          }
          return (
            <span
              key={index}
              className={`chat-word ${getRandomColor(index)} text-white px-1 rounded`}
            >
              {part.content}
            </span>
          )
        })}
      </span>
      {timestamp && (
        <span className="text-gray-400 text-xs ml-2">
          {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
    </div>
  )
})

ChatMessage.displayName = 'ChatMessage'

export default ChatMessage
