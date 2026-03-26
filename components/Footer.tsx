'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import Logo from './Logo'

const Footer: React.FC = () => {
  const router = useRouter()

  return (
    <footer className="bg-purple-900 bg-opacity-50 backdrop-blur-md border-t border-purple-700 mt-auto">
      <div className="w-full mx-auto px-4 py-8">
        <div className="flex flex-col gap-8">
          {/* Brand */}
          <div className="w-full">
            <div className="flex items-center gap-3 mb-4">
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Artistcase</span>
            </div>
            <p className="text-gray-300 text-sm">
              Create, share, and connect with artists worldwide. Share your creativity through videos, stories, and music.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => router.push('/privacy')}
                  className="text-gray-300 active:text-white text-sm transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push('/age-policy')}
                  className="text-gray-300 active:text-white text-sm transition-colors"
                >
                  Age Policy & Terms
                </button>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li>
                <a href="mailto:support@artistcase.com" className="text-gray-300 active:text-white text-sm transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 active:text-white text-sm transition-colors">
                  Help Center
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-purple-700 text-center">
          <p className="text-gray-400 text-sm">
            © 2023 Artistcase. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
