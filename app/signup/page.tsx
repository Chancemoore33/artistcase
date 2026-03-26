'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'

export default function SignUpPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    displayName: '',
    password: '',
    confirmPassword: '',
    bio: '',
    whoAreYou: '',
    famousFor: '',
    verificationLinks: [] as string[],
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [newLink, setNewLink] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const addLink = () => {
    if (newLink.trim() && !formData.verificationLinks.includes(newLink.trim())) {
      // Basic URL validation
      try {
        new URL(newLink.trim())
        setFormData({
          ...formData,
          verificationLinks: [...formData.verificationLinks, newLink.trim()],
        })
        setNewLink('')
      } catch {
        setError('Please enter a valid URL (e.g., https://example.com)')
      }
    }
  }

  const removeLink = (linkToRemove: string) => {
    setFormData({
      ...formData,
      verificationLinks: formData.verificationLinks.filter(link => link !== linkToRemove),
    })
  }

  const validateForm = () => {
    if (!formData.email || !formData.username || !formData.password) {
      setError('Please fill in all required fields.')
      return false
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address.')
      return false
    }

    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters long.')
      return false
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return false
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return false
    }

    if (!formData.bio.trim()) {
      setError('Please provide a biography.')
      return false
    }

    if (formData.bio.trim().length < 20) {
      setError('Biography must be at least 20 characters long.')
      return false
    }

    if (!formData.whoAreYou.trim()) {
      setError('Please explain who you are.')
      return false
    }

    if (formData.whoAreYou.trim().length < 20) {
      setError('Please provide more detail about who you are (at least 20 characters).')
      return false
    }

    if (!formData.famousFor.trim()) {
      setError('Please explain what you are famous for.')
      return false
    }

    if (formData.famousFor.trim().length < 20) {
      setError('Please provide more detail about what you are famous for (at least 20 characters).')
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      // Get existing users from localStorage
      const usersStr = localStorage.getItem('artistcase-users')
      const users = usersStr ? JSON.parse(usersStr) : []

      // Check if email already exists
      if (users.some((u: any) => u.email === formData.email.toLowerCase().trim())) {
        setError('An account with this email already exists.')
        setLoading(false)
        return
      }

      // Check if username already exists
      if (users.some((u: any) => u.username.toLowerCase() === formData.username.toLowerCase().trim())) {
        setError('This username is already taken.')
        setLoading(false)
        return
      }

      // Check if user has verification links for verification status
      const isVerified = formData.verificationLinks.length > 0

      // Create new user
      const newUser = {
        id: `user_${Date.now()}`,
        email: formData.email.toLowerCase().trim(),
        username: formData.username.trim(),
        displayName: formData.displayName.trim() || formData.username.trim(),
        password: formData.password, // In a real app, this would be hashed
        bio: formData.bio.trim(),
        whoAreYou: formData.whoAreYou.trim(),
        famousFor: formData.famousFor.trim(),
        verificationLinks: formData.verificationLinks,
        verified: isVerified,
        verificationStatus: isVerified ? 'pending' : 'unverified', // pending, verified, unverified
        createdAt: new Date().toISOString(),
      }

      // Save user
      users.push(newUser)
      localStorage.setItem('artistcase-users', JSON.stringify(users))

      // Auto-login after signup
      localStorage.setItem('artistcase-auth', JSON.stringify({
        user: {
          id: newUser.id,
          email: newUser.email,
          username: newUser.username,
          displayName: newUser.displayName,
        },
        token: `token_${Date.now()}`,
      }))

      // Redirect to home
      router.push('/')
    } catch (err) {
      setError('An error occurred. Please try again.')
      // Signup error handled - shown in UI
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center px-4 py-12 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Logo size={48} />
            <span className="text-white text-3xl font-bold">Artistcase</span>
          </div>
          <h1 className="text-white text-2xl font-bold mb-2">Create Account</h1>
          <p className="text-purple-200">Join Artistcase and start sharing your art</p>
        </div>

        {/* Sign Up Form */}
        <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl p-8 border border-purple-700 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-white text-sm font-medium mb-2">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Enter your email"
              />
            </div>

            {/* Username Input */}
            <div>
              <label htmlFor="username" className="block text-white text-sm font-medium mb-2">
                Username <span className="text-red-400">*</span>
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                required
                minLength={3}
                className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Choose a username"
              />
            </div>

            {/* Display Name Input */}
            <div>
              <label htmlFor="displayName" className="block text-white text-sm font-medium mb-2">
                Display Name
              </label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                value={formData.displayName}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Your display name (optional)"
              />
            </div>

            {/* Biography Input */}
            <div>
              <label htmlFor="bio" className="block text-white text-sm font-medium mb-2">
                Biography <span className="text-red-400">*</span>
              </label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                required
                minLength={20}
                rows={3}
                className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                placeholder="Tell us about yourself (min. 20 characters)"
              />
              <p className="text-xs text-purple-200 mt-1">
                You can add links to your social media, website, or other profiles in your biography
              </p>
            </div>

            {/* Who Are You */}
            <div>
              <label htmlFor="whoAreYou" className="block text-white text-sm font-medium mb-2">
                Who Are You? <span className="text-red-400">*</span>
              </label>
              <textarea
                id="whoAreYou"
                name="whoAreYou"
                value={formData.whoAreYou}
                onChange={handleChange}
                required
                minLength={20}
                rows={3}
                className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                placeholder="Explain who you are in detail (e.g., I am a digital artist, musician, influencer, etc.)"
              />
            </div>

            {/* What Are You Famous For */}
            <div>
              <label htmlFor="famousFor" className="block text-white text-sm font-medium mb-2">
                What Are You Famous For? <span className="text-red-400">*</span>
              </label>
              <textarea
                id="famousFor"
                name="famousFor"
                value={formData.famousFor}
                onChange={handleChange}
                required
                minLength={20}
                rows={3}
                className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                placeholder="Explain what you are famous for (e.g., viral TikTok videos, music releases, art exhibitions, etc.)"
              />
            </div>

            {/* Verification Links */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Verification Links (Optional)
              </label>
              <p className="text-xs text-purple-200 mb-2">
                Add links to verify your identity and get verified on Artistcase
              </p>
              <div className="flex gap-2 mb-2">
                <input
                  type="url"
                  value={newLink}
                  onChange={(e) => {
                    setNewLink(e.target.value)
                    setError('')
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addLink()
                    }
                  }}
                  className="flex-1 px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  placeholder="https://instagram.com/yourprofile"
                />
                <button
                  type="button"
                  onClick={addLink}
                  className="px-4 py-3 bg-purple-600 active:bg-purple-700 text-white rounded-lg font-medium transition-colors text-sm whitespace-nowrap"
                >
                  Add Link
                </button>
              </div>
              {formData.verificationLinks.length > 0 && (
                <div className="space-y-2 mt-2">
                  {formData.verificationLinks.map((link, index) => (
                    <div key={index} className="flex items-center gap-2 px-3 py-2 bg-purple-900 bg-opacity-50 rounded-lg">
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-purple-300 active:text-white text-sm truncate"
                      >
                        {link}
                      </a>
                      <button
                        type="button"
                        onClick={() => removeLink(link)}
                        className="text-red-400 active:text-red-300 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {formData.verificationLinks.length > 0 && (
                <p className="text-xs text-green-300 mt-2">
                  ✓ Verification pending - Your account will be reviewed
                </p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-white text-sm font-medium mb-2">
                Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all pr-12"
                  placeholder="Create a password (min. 6 characters)"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300 active:text-white transition-colors"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password Input */}
            <div>
              <label htmlFor="confirmPassword" className="block text-white text-sm font-medium mb-2">
                Confirm Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all pr-12"
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300 active:text-white transition-colors"
                >
                  {showConfirmPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => router.push('/forgot-password')}
                className="text-sm text-purple-300 active:text-white font-medium transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-3 text-red-200 text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 active:bg-purple-700 disabled:bg-purple-800 disabled: text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-purple-200 text-sm">
              Already have an account?{' '}
              <button
                onClick={() => router.push('/login')}
                className="text-purple-300 active:text-white font-medium transition-colors"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
