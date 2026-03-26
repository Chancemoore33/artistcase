'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'
import AIAgent from '@/components/AIAgent'

export default function AIAgentPage() {
  const router = useRouter()

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700">
        <div className="w-full mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 " onClick={() => router.push('/')}>
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Artistcase</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
              >
                Feed
              </button>
              <button
                onClick={() => router.push('/profile')}
                className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
              >
                Case
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="w-full mx-auto px-4 py-8 pb-20" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))' }}>
        {/* AI Agent Section */}
        <div className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">YesAi</h1>
              <p className="text-purple-300">Your creative content companion</p>
            </div>
          </div>

          <div className="space-y-4 text-white">
            <div>
              <h2 className="text-xl font-semibold mb-3">What I can help with:</h2>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">✨</span>
                  Content creation tips and strategies
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">🎵</span>
                  Music recommendations for your videos
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">🎬</span>
                  Video editing and filter suggestions
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">📈</span>
                  Engagement and growth strategies
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">💡</span>
                  Feature explanations and how-tos
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* AI Chat Interface */}
        <div className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 overflow-hidden">
          <AIAgent minimized={false} />
        </div>
      </div>
    </div>
  )
}
