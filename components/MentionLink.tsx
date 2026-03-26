'use client'

import React, { memo, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface MentionLinkProps {
  text: string
  className?: string
  mentionClassName?: string
}

const MentionLink: React.FC<MentionLinkProps> = memo(({ text, className = '', mentionClassName = '' }) => {
  const router = useRouter()

  const handleMentionClick = useCallback(
    (username: string, e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      // Navigate to user profile
      router.push(`/profile?user=${username}`)
    },
    [router]
  )

  // Parse text and detect @mentions
  const parseText = (text: string) => {
    // Regex to match @username (username can contain letters, numbers, underscores, and dots)
    const mentionRegex = /@([a-zA-Z0-9_.]+)/g
    const parts: Array<{ type: 'text' | 'mention'; content: string; username?: string }> = []
    let lastIndex = 0
    let match

    while ((match = mentionRegex.exec(text)) !== null) {
      // Add text before the mention
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.substring(lastIndex, match.index),
        })
      }

      // Add the mention
      parts.push({
        type: 'mention',
        content: match[0], // Full match including @
        username: match[1], // Just the username without @
      })

      lastIndex = match.index + match[0].length
    }

    // Add remaining text after last mention
    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.substring(lastIndex),
      })
    }

    // If no mentions found, return original text
    if (parts.length === 0) {
      return [{ type: 'text' as const, content: text }]
    }

    return parts
  }

  const parts = parseText(text)

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.type === 'mention' && part.username) {
          return (
            <button
              key={index}
              onClick={(e) => handleMentionClick(part.username!, e)}
              className={`text-purple-300 active:text-purple-200 font-semibold underline  transition-colors ${mentionClassName}`}
              title={`View @${part.username}'s profile`}
            >
              {part.content}
            </button>
          )
        }
        return <span key={index}>{part.content}</span>
      })}
    </span>
  )
})

MentionLink.displayName = 'MentionLink'

export default MentionLink
