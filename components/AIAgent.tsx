'use client'

import React, { useState, useRef, useEffect } from 'react'
import Logo from './Logo'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface AIAgentProps {
  onClose?: () => void
  minimized?: boolean
}

const AIAgent: React.FC<AIAgentProps> = ({ onClose, minimized = false }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi! I'm YesAi, your Artistcase AI assistant. I can help you with:\n\n• Content creation tips\n• Music recommendations\n• Video editing suggestions\n• Engagement strategies\n• Feature questions\n\nWhat would you like help with?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [isMinimized, setIsMinimized] = useState(minimized)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const generateAIResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase()

    // Content creation tips
    if (lowerMessage.includes('tip') || lowerMessage.includes('help') || lowerMessage.includes('how')) {
      return "Here are some content creation tips:\n\n✨ Use good lighting - Natural light works best!\n🎵 Choose music that matches your content's vibe\n📱 Film in vertical format (9:16) for best results\n🎨 Try different filters to find your style\n💡 Post consistently to grow your audience\n\nWant more specific tips?"
    }

    // Music recommendations
    if (lowerMessage.includes('music') || lowerMessage.includes('song') || lowerMessage.includes('playlist')) {
      return "Great question! For music:\n\n🎵 Upbeat Pop - Perfect for energetic content\n🎶 Chill Vibes - Great for laid-back videos\n🎸 Electronic Beat - Ideal for modern, trendy posts\n🎤 Hip Hop Flow - Perfect for urban content\n\nCheck out the Playlist section to browse more! Want recommendations based on your content?"
    }

    // Video editing
    if (lowerMessage.includes('edit') || lowerMessage.includes('filter') || lowerMessage.includes('effects')) {
      return "Video editing tips:\n\n🎬 Use the upload page to add filters\n🎨 Try Vintage for nostalgic vibes\n⚫ B&W creates dramatic, timeless content\n🌈 Warm/Cool filters set the mood\n✨ Less is more - don't overdo it!\n\nWant help choosing the perfect filter?"
    }

    // Engagement
    if (lowerMessage.includes('engagement') || lowerMessage.includes('followers') || lowerMessage.includes('grow')) {
      return "To grow your audience:\n\n📈 Post consistently (daily is ideal)\n⏰ Find your best posting times\n💬 Engage with comments and messages\n🔗 Collaborate with other creators\n🎯 Use relevant tags and mentions\n📱 Go live regularly to connect with fans\n\nNeed more specific strategies?"
    }

    // Features
    if (lowerMessage.includes('feature') || lowerMessage.includes('how do i') || lowerMessage.includes('upload')) {
      return "Here's how to use Artistcase:\n\n📤 Upload: Click Upload button → Select video → Add filters/music → Post\n📸 Stories: Create stories with tags and mentions\n📺 Live: Go live to stream in real-time\n💬 Messages: Connect with other creators\n🎵 Playlist: Save your favorite songs\n\nWhat feature would you like to learn more about?"
    }

    // General responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return "Hello! 👋 I'm here to help you create amazing content on Artistcase! What would you like to know?"
    }

    if (lowerMessage.includes('thanks') || lowerMessage.includes('thank you')) {
      return "You're welcome! 😊 Happy creating! Let me know if you need anything else."
    }

    // Default response
    return "That's interesting! I can help you with:\n\n• Content creation tips\n• Music recommendations\n• Video editing help\n• Growing your audience\n• Using Artistcase features\n\nWhat specific help do you need?"
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate AI thinking
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateAIResponse(input),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-20 right-4 w-14 h-14 bg-purple-600 active:bg-purple-700 text-white rounded-full shadow-lg flex items-center justify-center z-50 transition-all active:scale-95"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </button>
    )
  }

  return (
    <div className="fixed bottom-20 right-2 left-2 w-auto max-w-[calc(100vw-1rem)] h-[calc(100vh-6rem)] max-h-[600px] bg-purple-900 bg-opacity-95 backdrop-blur-md border border-purple-700 rounded-lg shadow-2xl flex flex-col z-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-purple-700 bg-purple-800 bg-opacity-50 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-bold">YesAi</h3>
            <p className="text-purple-300 text-xs">Always here to help</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1 active:bg-purple-700 rounded transition-colors"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 active:bg-purple-700 rounded transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-purple-600 text-white'
                  : 'bg-purple-800 bg-opacity-50 text-white border border-purple-700'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-purple-800 bg-opacity-50 text-white border border-purple-700 rounded-lg p-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-purple-700 bg-purple-800 bg-opacity-30 rounded-b-lg">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="px-4 py-2 bg-purple-600 active:bg-purple-700 disabled:bg-purple-800 disabled: text-white rounded-lg font-medium transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default AIAgent
