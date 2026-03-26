'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'

export default function SupportPage() {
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
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
            >
              Back to App
            </button>
          </div>
        </div>
      </nav>

      <div className="w-full mx-auto px-4 py-8 pb-20" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))' }}>
        <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl shadow-2xl p-6">
          <h1 className="text-3xl font-bold text-white mb-6">Support</h1>
          
          <div className="space-y-8 text-white">
            <section>
              <h2 className="text-2xl font-bold mb-4 text-purple-200">Get Help</h2>
              <p className="text-lg opacity-90 mb-4">
                We're here to help! If you have questions, need assistance, or want to report an issue, 
                please reach out to us.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4 text-purple-200">Contact Us</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Email Support</h3>
                  <p className="opacity-90">
                    For general inquiries and support, please email us at:
                  </p>
                  <a 
                    href="mailto:support@artistcase.com" 
                    className="text-purple-300 active:text-purple-200 underline"
                  >
                    support@artistcase.com
                  </a>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4 text-purple-200">Frequently Asked Questions</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold mb-2">How do I upload a video?</h3>
                  <p className="opacity-90">
                    Tap the &quot;Upload&quot; button in the navigation bar, select a video from your library, 
                    add filters and music, then post!
                  </p>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold mb-2">How do I create a story?</h3>
                  <p className="opacity-90">
                    Tap &quot;Your Story&quot; in the stories bar at the top, select a photo or video, 
                    add tags and mentions, then share!
                  </p>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold mb-2">How do I save songs to my playlist?</h3>
                  <p className="opacity-90">
                    Go to the Playlist page, browse available songs, and tap the &quot;+&quot; button 
                    to add songs to your playlist.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold mb-2">How do I send a message?</h3>
                  <p className="opacity-90">
                    Navigate to the Messages page, select a user, and start chatting! 
                    Messages support colorful text styling.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4 text-purple-200">Report an Issue</h2>
              <p className="opacity-90 mb-4">
                If you encounter a bug or technical issue, please email us at{' '}
                <a 
                  href="mailto:support@artistcase.com" 
                  className="text-purple-300 active:text-purple-200 underline"
                >
                  support@artistcase.com
                </a>
                {' '}with details about the problem.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4 text-purple-200">Privacy & Policies</h2>
              <div className="space-y-2">
                <a
                  href="/privacy"
                  className="block text-purple-300 active:text-purple-200 underline"
                >
                  Privacy Policy
                </a>
                <a
                  href="/age-policy"
                  className="block text-purple-300 active:text-purple-200 underline"
                >
                  Age Policy
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
