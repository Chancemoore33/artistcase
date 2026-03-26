'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'
import ChatMessage from '@/components/ChatMessage'
import DeleteConfirmModal from '@/components/DeleteConfirmModal'
import { createNotification } from '@/utils/notifications'
import { logger } from '@/utils/logger'

// Avoid Next.js prerender/export errors from `useSearchParams()`.
export const dynamic = 'force-dynamic'

interface Conversation {
  id: string
  username: string
  avatar: string
  lastMessage: string
  timestamp: Date
  unread: number
}

const mockConversations: Conversation[] = [
  {
    id: '1',
    username: 'artist1',
    avatar: '👤',
    lastMessage: 'Hey! Check out my latest work',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    unread: 2,
  },
  {
    id: '2',
    username: 'artist2',
    avatar: '👤',
    lastMessage: 'Love your style!',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    unread: 0,
  },
  {
    id: '3',
    username: 'artist3',
    avatar: '👤',
    lastMessage: 'Can we collaborate?',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    unread: 1,
  },
]

const mockDirectMessages = [
  { id: 'msg-1', username: 'artist1', message: 'Hey! Check out my latest work', timestamp: new Date(Date.now() - 1000 * 60 * 5) },
  { id: 'msg-2', username: 'You', message: 'That looks amazing!', timestamp: new Date(Date.now() - 1000 * 60 * 4) },
  { id: 'msg-3', username: 'artist1', message: 'Thanks! I spent hours on it', timestamp: new Date(Date.now() - 1000 * 60 * 3) },
  { id: 'msg-4', username: 'You', message: 'The colors are perfect', timestamp: new Date(Date.now() - 1000 * 60 * 2) },
  { id: 'msg-5', username: 'artist1', message: 'Appreciate it!', timestamp: new Date(Date.now() - 1000 * 60 * 1) },
]

export default function MessagesPage() {
  const router = useRouter()
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState(mockDirectMessages)
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [showUserSearch, setShowUserSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; messageId: string | null }>({
    isOpen: false,
    messageId: null,
  })
  
  // Mock users for search - in real app, fetch from API
  const allUsers = [
    { username: 'artist1', displayName: 'Creative Artist', avatar: '👤' },
    { username: 'artist2', displayName: 'Digital Creator', avatar: '🎨' },
    { username: 'artist3', displayName: 'Music Producer', avatar: '✨' },
    { username: 'follower1', displayName: 'Follower One', avatar: '🎨' },
    { username: 'follower2', displayName: 'Follower Two', avatar: '✨' },
    { username: 'follower3', displayName: 'Follower Three', avatar: '🎭' },
  ]
  
  // Filter users based on search query
  const filteredUsers = allUsers.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  ).filter(user => !mockConversations.find(conv => conv.username === user.username))
  
  // Load messages from localStorage
  useEffect(() => {
    const loadMessages = () => {
      try {
        const storedMessages = localStorage.getItem('artistcase-messages')
        if (storedMessages) {
          const allMessages = JSON.parse(storedMessages)
          
          // Update conversations list with story reactions
          const updatedConversations = [...mockConversations]
          
          // Check for story reaction conversations
          Object.keys(allMessages).forEach((conversationId) => {
            if (conversationId.startsWith('story-reaction-')) {
              const username = conversationId.replace('story-reaction-', '')
              const conversationMessages = allMessages[conversationId]
              
              if (conversationMessages && conversationMessages.length > 0) {
                const lastMessage = conversationMessages[conversationMessages.length - 1]
                const existingConv = updatedConversations.find(conv => conv.username === username)
                
                if (existingConv) {
                  existingConv.lastMessage = lastMessage.message || lastMessage.emoji || 'reacted to your story'
                  existingConv.timestamp = new Date(lastMessage.timestamp)
                  existingConv.unread = (existingConv.unread || 0) + 1
                } else {
                  updatedConversations.push({
                    id: conversationId,
                    username: username,
                    avatar: allUsers.find(u => u.username === username)?.avatar || '👤',
                    lastMessage: lastMessage.message || lastMessage.emoji || 'reacted to your story',
                    timestamp: new Date(lastMessage.timestamp),
                    unread: 1,
                  })
                }
              }
            }
          })
          
          // If a conversation is selected, load its messages
          if (selectedConversation) {
            const conversationMessages = allMessages[selectedConversation.id] || []
            setMessages(conversationMessages)
          }
        }
      } catch (error) {
        // Failed to load messages
      }
    }

    loadMessages()

    // Listen for new messages (including story reactions)
    const handleNewMessage = () => {
      loadMessages()
    }
    window.addEventListener('new-message', handleNewMessage)
    
    return () => {
      window.removeEventListener('new-message', handleNewMessage)
    }
  }, [selectedConversation, allUsers])

  // Handle user selection from URL params (when coming from profile)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const userParam = params.get('user')
      if (userParam) {
        // Check if conversation already exists
        const existingConv = mockConversations.find(conv => conv.username === userParam)
        if (existingConv) {
          setSelectedConversation(existingConv)
        } else {
          // Create new conversation
          const newConv: Conversation = {
            id: `new-${userParam}`,
            username: userParam,
            avatar: allUsers.find(u => u.username === userParam)?.avatar || '👤',
            lastMessage: 'No messages yet',
            timestamp: new Date(),
            unread: 0,
          }
          setSelectedConversation(newConv)
          setMessages([]) // Clear messages for new conversation
        }
        // Clean up URL param
        router.replace('/messages', { scroll: false })
      }
    } catch {
      // no-op
    }
  }, [router])
  
  // Function to start a new conversation
  const startNewConversation = (username: string) => {
    const existingConv = mockConversations.find(conv => conv.username === username)
    if (existingConv) {
      setSelectedConversation(existingConv)
    } else {
      const newConv: Conversation = {
        id: `new-${username}`,
        username: username,
        avatar: allUsers.find(u => u.username === username)?.avatar || '👤',
        lastMessage: 'No messages yet',
        timestamp: new Date(),
        unread: 0,
      }
      setSelectedConversation(newConv)
      setMessages([])
    }
    setShowUserSearch(false)
    setSearchQuery('')
  }

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const sendMessage = () => {
    if (newMessage.trim() && selectedConversation) {
      const messageText = newMessage.trim()
      const newMsg = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        username: 'You',
        message: messageText,
        timestamp: new Date(),
      }
      setMessages([
        ...messages,
        newMsg,
      ])
      
      // Update conversation last message if it exists in the list
      // In a real app, this would update the conversation in the backend
      
      // Create notification for the recipient
      if (selectedConversation) {
        createNotification({
          type: 'message',
          username: selectedConversation.username,
          displayName: selectedConversation.username,
          avatar: selectedConversation.avatar,
          message: 'New message sent',
        })
      }
      
      setNewMessage('')
    }
  }
  
  const deleteMessage = (messageId: string) => {
    setDeleteModal({ isOpen: true, messageId })
  }

  const confirmDeleteMessage = () => {
    if (!deleteModal.messageId) return

    try {
      // Remove from local state
      const updatedMessages = messages.filter((msg: any) => {
        const msgId = msg.id || `msg-${messages.indexOf(msg)}`
        return msgId !== deleteModal.messageId
      })
      setMessages(updatedMessages)

      // Remove from localStorage
      try {
        const storedMessages = localStorage.getItem('artistcase-messages')
        if (storedMessages) {
          const allMessages = JSON.parse(storedMessages)
          const conversationId = selectedConversation?.id || 'default'
          
          if (allMessages[conversationId]) {
            const conversationMessages = allMessages[conversationId].filter((msg: any, index: number) => {
              const msgId = msg.id || `msg-${index}`
              return msgId !== deleteModal.messageId
            })
            allMessages[conversationId] = conversationMessages
            localStorage.setItem('artistcase-messages', JSON.stringify(allMessages))
          }
        }
      } catch (error) {
        logger.error('Failed to delete message from storage:', error)
      }

      createNotification({
        type: 'message',
        username: selectedConversation?.username || 'currentuser',
        displayName: selectedConversation?.username || 'User',
        avatar: selectedConversation?.avatar || '👤',
        message: 'Message deleted',
      })
      setDeleteModal({ isOpen: false, messageId: null })
    } catch (error) {
      logger.error('Failed to delete message:', error)
      createNotification({
        type: 'message',
        username: selectedConversation?.username || 'currentuser',
        displayName: selectedConversation?.username || 'User',
        avatar: selectedConversation?.avatar || '👤',
        message: 'Failed to delete message. Please try again.',
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Mobile App Only - No Desktop Navigation */}
      <div className="w-full h-full px-4 py-4 overflow-hidden">
        <div className="flex flex-col gap-4 h-full" style={{ height: 'calc(100dvh - 5rem)' }}>
          {/* Conversations List */}
          <div className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-purple-700">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-white font-bold text-xl">Chat</h2>
                <button
                  onClick={() => setShowUserSearch(!showUserSearch)}
                  className="p-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg transition-colors"
                  title="New chat"
                  aria-label="Start new chat"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
              
              {/* User Search Bar */}
              {showUserSearch && (
                <div className="relative mb-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search users to chat with..."
                    className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    autoFocus
                  />
                  {searchQuery && filteredUsers.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-purple-900 bg-opacity-95 backdrop-blur-md rounded-lg border border-purple-700 shadow-2xl z-50 max-h-60 overflow-y-auto">
                      <div className="p-2 space-y-1">
                        {filteredUsers.map((user) => (
                          <button
                            key={user.username}
                            onClick={() => startNewConversation(user.username)}
                            className="w-full flex items-center gap-3 p-2 active:bg-purple-800 active:bg-opacity-50 rounded-lg transition-colors text-left"
                          >
                            <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-lg flex-shrink-0">
                              {user.avatar}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-white text-sm font-medium truncate">{user.displayName}</div>
                              <div className="text-gray-400 text-xs truncate">@{user.username}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {searchQuery && filteredUsers.length === 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-purple-900 bg-opacity-95 backdrop-blur-md rounded-lg border border-purple-700 shadow-2xl z-50 p-4 text-center text-gray-400 text-sm">
                      No users found
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex-1 overflow-y-auto">
              {mockConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`w-full p-4 text-left active:bg-purple-800 active:bg-opacity-50 transition-colors border-b border-purple-700 ${
                    selectedConversation?.id === conv.id ? 'bg-purple-800 bg-opacity-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-2xl">
                      {conv.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            router.push(`/profile?user=${conv.username}`)
                          }}
                          className="text-white font-semibold truncate active:text-purple-300 transition-colors  underline"
                          title={`View @${conv.username}'s profile`}
                        >
                          @{conv.username}
                        </button>
                        {conv.unread > 0 && (
                          <span className="bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-300 text-sm truncate">{conv.lastMessage}</p>
                      <p className="text-gray-400 text-xs mt-1">
                        {conv.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 flex flex-col flex-1">
            {selectedConversation ? (
              <>
                <div className="p-4 border-b border-purple-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-xl">
                      {selectedConversation.avatar}
                    </div>
                    <div>
                      <button
                        onClick={() => router.push(`/profile?user=${selectedConversation.username}`)}
                        className="text-white font-bold active:text-purple-300 transition-colors  underline"
                        title={`View @${selectedConversation.username}'s profile`}
                      >
                        @{selectedConversation.username}
                      </button>
                      <p className="text-gray-400 text-xs">Active now</p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {messages.map((msg: any, index) => {
                    const msgId = msg.id || `msg-${index}`
                    return (
                      <div key={msgId} className="group relative">
                        <ChatMessage 
                          username={msg.username}
                          message={msg.message}
                          timestamp={msg.timestamp instanceof Date ? msg.timestamp : new Date(msg.timestamp)}
                          type={msg.type}
                          emoji={msg.emoji}
                          storyId={msg.storyId}
                          storyMedia={msg.storyMedia}
                        />
                        {msg.username === 'You' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteMessage(msgId)
                            }}
                            className="absolute top-0 right-0 p-2 opacity-0 group-active:opacity-100 bg-red-600 bg-opacity-80 active:bg-opacity-100 rounded-full transition-opacity z-10 touch-manipulation"
                            title="Delete message"
                            aria-label="Delete message"
                          >
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </div>
                <div className="p-4 border-t border-purple-700">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 bg-white bg-opacity-10 border border-purple-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      onClick={sendMessage}
                      className="px-6 py-2 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <svg
                    className="w-16 h-16 mx-auto mb-4"
                    fill="none"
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
                  <p className="mb-4">Select a conversation or search for a user to start messaging</p>
                  <button
                    onClick={() => setShowUserSearch(true)}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 active:from-purple-700 active:to-pink-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 mx-auto"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Start New Chat
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, messageId: null })}
        onConfirm={confirmDeleteMessage}
        title="Delete Message"
        message="Are you sure you want to delete this message? This action cannot be undone."
        itemType="message"
      />
    </div>
  )
}
