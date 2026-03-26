'use client'

import React, { useState, useEffect, useRef } from 'react'

interface ChatMessage {
  username: string
  message: string
  timestamp?: Date
}

interface LiveChatOverlayProps {
  messages: ChatMessage[]
  onSendMessage?: (message: string) => void
  className?: string
}

const LiveChatOverlay: React.FC<LiveChatOverlayProps> = ({
  messages,
  onSendMessage,
  className = '',
}) => {
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (newMessage.trim() && onSendMessage) {
      onSendMessage(newMessage.trim())
      setNewMessage('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div
      className={`absolute left-4 top-4 bottom-4 w-80 bg-black bg-opacity-70 backdrop-blur-md rounded-lg border border-white border-opacity-10 flex flex-col overflow-hidden ${className}`}
      ref={chatContainerRef}
    >
      {/* Chat Header */}
      <div className="px-4 py-3 border-b border-white border-opacity-10">
        <h3 className="text-white font-bold text-sm">Live Chat</h3>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
        {messages.map((msg, index) => (
          <div key={index} className="text-white text-sm break-words">
            <span className="font-semibold text-purple-300">{msg.username}:</span>{' '}
            <span className="text-white">{msg.message}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {onSendMessage && (
        <div className="px-3 py-3 border-t border-white border-opacity-10">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Say something..."
              className="flex-1 px-3 py-2 bg-white bg-opacity-10 border border-white border-opacity-20 rounded text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <button
              onClick={handleSend}
              className="px-4 py-2 bg-purple-600 active:bg-purple-700 text-white rounded text-sm font-medium transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default LiveChatOverlay
