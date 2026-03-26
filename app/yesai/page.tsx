'use client'

/**
 * YesAi - AI Chat Assistant for Mobile App
 * Mobile App ONLY - NO web app coding
 * Similar to ChatGPT and Gemini AI apps
 * 
 * This component is designed exclusively for mobile devices (iOS/Android via Capacitor)
 * All styling and interactions are optimized for touch interfaces
 * NO desktop browser support - Mobile App Only
 */

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function YesAiPage() {
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm YesAi, your AI assistant. I can help you with:\n\n• Content creation and ideas\n• Music recommendations\n• Video editing tips\n• Growing your audience\n• Artistcase features\n• Creative inspiration\n\nWhat would you like to know?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom when new messages arrive - Mobile App Only
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  // Focus input on mount - Mobile App Only (touch-optimized)
  useEffect(() => {
    // Small delay to ensure smooth transition on mobile
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 300)
    return () => clearTimeout(timer)
  }, [])

  // Generate AI response - Mobile App Only
  // Can be replaced with actual API call (mobile-optimized endpoint)
  const generateAIResponse = useCallback((userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase().trim()

    // Greetings
    if (lowerMessage.match(/^(hi|hello|hey|greetings|what's up|sup)/)) {
      return "Hello! 👋 I'm YesAi, your creative AI assistant. How can I help you today?"
    }

    // Content creation
    if (lowerMessage.includes('content') || lowerMessage.includes('idea') || lowerMessage.includes('create') || lowerMessage.includes('post')) {
      return "Great question! Here are some content creation tips:\n\n✨ **Lighting**: Natural light works best, especially during golden hour\n🎵 **Music**: Choose tracks that match your content's energy\n📱 **Format**: Film in vertical (9:16) for best mobile viewing\n🎨 **Filters**: Experiment with different styles to find your signature look\n💡 **Consistency**: Post regularly to build your audience\n📝 **Captions**: Engaging captions increase interaction\n\nWant more specific tips for your content?"
    }

    // Music recommendations
    if (lowerMessage.includes('music') || lowerMessage.includes('song') || lowerMessage.includes('playlist') || lowerMessage.includes('beat')) {
      return "Music is key to great content! Here are recommendations:\n\n🎵 **Upbeat Pop** - Perfect for energetic, fun content\n🎶 **Chill Vibes** - Great for laid-back, aesthetic videos\n🎸 **Electronic** - Ideal for modern, trendy posts\n🎤 **Hip Hop** - Perfect for urban, street-style content\n🎹 **Acoustic** - Beautiful for intimate, emotional moments\n\nYou can browse the Playlist section in the app to discover more! What vibe are you going for?"
    }

    // Video editing
    if (lowerMessage.includes('edit') || lowerMessage.includes('filter') || lowerMessage.includes('effect') || lowerMessage.includes('video')) {
      return "Video editing tips:\n\n🎬 **Filters**: Try Vintage for nostalgic vibes, B&W for drama\n⚡ **Speed**: Slow motion adds emphasis, fast-forward shows progress\n✂️ **Trim**: Keep it engaging - cut out dead air\n🎨 **Color**: Warm tones feel cozy, cool tones feel modern\n✨ **Transitions**: Smooth cuts keep viewers watching\n📐 **Aspect Ratio**: 9:16 is perfect for mobile feeds\n\nNeed help choosing the right filter for your video?"
    }

    // Growth and engagement
    if (lowerMessage.includes('grow') || lowerMessage.includes('followers') || lowerMessage.includes('engagement') || lowerMessage.includes('audience') || lowerMessage.includes('popular')) {
      return "Growing your audience takes strategy:\n\n📈 **Consistency**: Post daily or at least 3-4 times per week\n⏰ **Timing**: Find when your audience is most active\n💬 **Engage**: Reply to comments and messages promptly\n🔗 **Collaborate**: Work with other creators in your niche\n🎯 **Hashtags**: Use relevant tags to reach new audiences\n📱 **Live**: Go live regularly to connect with fans in real-time\n📊 **Analytics**: Track what content performs best\n\nWhat's your current follower count? I can give more specific advice!"
    }

    // Features and how-to
    if (lowerMessage.includes('how') || lowerMessage.includes('feature') || lowerMessage.includes('upload') || lowerMessage.includes('use') || lowerMessage.includes('do i')) {
      return "Here's how to use Artistcase features:\n\n📤 **Upload**: Tap the logo → Choose upload type → Select media → Edit → Post\n📸 **Stories**: Create temporary stories with tags and mentions\n📺 **Live**: Go live to stream and interact with viewers\n💬 **Messages**: Connect and chat with other creators\n🎵 **Playlist**: Save and organize your favorite songs\n❤️ **Likes**: Double-tap or tap heart to like posts\n🔍 **Search**: Find users, songs, and hashtags\n\nWhich feature would you like to learn more about?"
    }

    // Creative inspiration
    if (lowerMessage.includes('inspiration') || lowerMessage.includes('idea') || lowerMessage.includes('creative') || lowerMessage.includes('what should')) {
      return "Here are some creative content ideas:\n\n🎭 **Day in the Life**: Show your creative process\n🎨 **Behind the Scenes**: Share how you make your art\n🎵 **Music Reaction**: React to trending songs\n💡 **Tips & Tricks**: Share your expertise\n🎬 **Challenges**: Participate in trending challenges\n📸 **Before & After**: Show transformations\n🎪 **Collaborations**: Team up with other creators\n\nWhat type of content do you create? I can give more specific ideas!"
    }

    // Thanks
    if (lowerMessage.match(/^(thanks|thank you|ty|appreciate)/)) {
      return "You're welcome! 😊 Happy creating! Feel free to ask me anything else - I'm here to help!"
    }

    // Goodbye
    if (lowerMessage.match(/^(bye|goodbye|see you|later|cya)/)) {
      return "See you later! 👋 Keep creating amazing content!"
    }

    // Default response
    return "That's interesting! I can help you with:\n\n• Content creation ideas and tips\n• Music recommendations\n• Video editing help\n• Growing your audience\n• Using Artistcase features\n• Creative inspiration\n\nWhat specific help do you need? Feel free to ask me anything!"
  }, [])

  const handleSend = useCallback(async () => {
    if (!input.trim() || isTyping) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = input.trim()
    setInput('')
    setIsTyping(true)

    // Simulate AI thinking - Mobile App Only
    // Can be replaced with actual API call (mobile-optimized endpoint)
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateAIResponse(currentInput),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
      setIsTyping(false)
    }, 800 + Math.random() * 700) // 800-1500ms delay for realistic feel on mobile
  }, [input, isTyping, generateAIResponse])

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden"
      style={{ 
        width: '100vw', 
        height: '100dvh',
        maxWidth: '100vw',
        maxHeight: '100dvh',
        minWidth: '100vw',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        margin: 0,
        padding: 0
      }}
    >
      {/* Header - Mobile App Only - NO web app coding */}
      <header 
        className="flex-shrink-0 bg-white border-b border-gray-200 shadow-sm z-10 touch-manipulation" 
        style={{ 
          paddingTop: 'env(safe-area-inset-top, 0px)',
          WebkitTapHighlightColor: 'transparent'
        }}
      >
        <div className="flex items-center justify-between px-4 h-14">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 flex items-center justify-center active:bg-gray-100 rounded-full transition-colors touch-manipulation"
            style={{ minWidth: '44px', minHeight: '44px' }}
            aria-label="Back"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h1 className="text-lg font-semibold text-gray-900">YesAi</h1>
            {/* Small Artistcase Logo - Mobile App Only */}
            <div className="ml-1">
              <Logo size={16} className="opacity-60" />
            </div>
          </div>

          <button
            onClick={() => setMessages([{
              id: '1',
              role: 'assistant',
              content: "Hello! I'm YesAi, your AI assistant. I can help you with:\n\n• Content creation and ideas\n• Music recommendations\n• Video editing tips\n• Growing your audience\n• Artistcase features\n• Creative inspiration\n\nWhat would you like to know?",
              timestamp: new Date(),
            }])}
            className="w-10 h-10 flex items-center justify-center active:bg-gray-100 rounded-full transition-colors touch-manipulation"
            style={{ minWidth: '44px', minHeight: '44px' }}
            aria-label="New Chat"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </header>

      {/* Messages Container - Mobile App Only - NO web app coding */}
      <div 
        className="flex-1 overflow-y-auto px-4 py-6 space-y-4 touch-manipulation"
        style={{
          WebkitOverflowScrolling: 'touch',
          overscrollBehavior: 'contain',
          paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))',
          WebkitTapHighlightColor: 'transparent'
        }}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-br-sm'
                  : 'bg-white text-gray-900 shadow-sm border border-gray-200 rounded-bl-sm'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <span className="text-xs font-medium text-gray-500">YesAi</span>
                </div>
              )}
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                {message.content}
              </p>
            </div>
          </div>
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start animate-fade-in">
            <div className="bg-white text-gray-900 shadow-sm border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <span className="text-xs font-medium text-gray-500">YesAi is typing...</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Mobile App Only - NO web app coding */}
      <div 
        className="flex-shrink-0 bg-white border-t border-gray-200 px-4 py-3 touch-manipulation"
        style={{ 
          paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
          WebkitTapHighlightColor: 'transparent'
        }}
      >
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                // Auto-resize textarea - Mobile App Only
                e.target.style.height = 'auto'
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
              }}
              onKeyPress={handleKeyPress}
              placeholder="Message YesAi..."
              rows={1}
              className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-full text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none overflow-hidden touch-manipulation"
              style={{
                maxHeight: '120px',
                minHeight: '44px', // Minimum touch target size for mobile
                lineHeight: '1.5',
                WebkitTapHighlightColor: 'transparent',
                WebkitAppearance: 'none',
                fontSize: '16px' // Prevents iOS zoom on focus
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className={`w-11 h-11 flex items-center justify-center rounded-full transition-all flex-shrink-0 touch-manipulation ${
              input.trim() && !isTyping
                ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white active:scale-95 shadow-lg'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            style={{ 
              minWidth: '44px', 
              minHeight: '44px', // Minimum touch target size for mobile
              WebkitTapHighlightColor: 'transparent'
            }}
            aria-label="Send"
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
