'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)

    try {
      // Get users from localStorage
      const usersStr = localStorage.getItem('artistcase-users')
      const users = usersStr ? JSON.parse(usersStr) : []

      // Find user by email
      const user = users.find((u: any) => u.email === email.toLowerCase().trim())

      if (!user) {
        // Don't reveal if email exists for security, but still show success message
        setSuccess(true)
        setLoading(false)
        return
      }

      // Generate reset token (in a real app, this would be stored server-side with expiration)
      const resetToken = `reset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      // Store reset token in localStorage (in a real app, this would be in a database)
      const resetTokensStr = localStorage.getItem('artistcase-reset-tokens') || '[]'
      const resetTokens = JSON.parse(resetTokensStr)
      resetTokens.push({
        email: user.email,
        token: resetToken,
        expiresAt: Date.now() + (60 * 60 * 1000), // 1 hour from now
      })
      localStorage.setItem('artistcase-reset-tokens', JSON.stringify(resetTokens))

      // In a real app, you would send an email here using a service like:
      // - Resend (https://resend.com)
      // - SendGrid (https://sendgrid.com)
      // - AWS SES (https://aws.amazon.com/ses/)
      // - Nodemailer with SMTP
      //
      // Example email content:
      const resetLink = `${window.location.origin}/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`
      
      // For demo purposes, we'll log the reset link
      // In production, this would be sent via email
      // Password reset link would be sent via email
      
      // Show success message
      setSuccess(true)

      // In a real app, you would make an API call here:
      // await fetch('/api/auth/forgot-password', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email: user.email }),
      // })

    } catch (err) {
      setError('An error occurred. Please try again.')
      // Error handled - shown in UI
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Logo size={48} />
              <span className="text-white text-3xl font-bold">Artistcase</span>
            </div>
          </div>

          <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl p-8 border border-purple-700 shadow-2xl text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-green-500 bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-white text-2xl font-bold mb-2">Check Your Email</h2>
              <p className="text-purple-200 mb-2">
                We've sent a password reset link to <strong className="text-white">{email}</strong>
              </p>
              <p className="text-purple-300 text-sm">
                Click the link in your email to reset your password. The link will expire in 1 hour.
              </p>
            </div>

            <div className="bg-purple-900 bg-opacity-30 rounded-lg p-4 mb-6 text-left">
              <p className="text-purple-200 text-sm">
                <strong className="text-white">Note:</strong> If you don't see the email, check your spam folder. 
                The reset link will expire in 1 hour.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => router.push('/login')}
                className="w-full bg-purple-600 active:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Back to Sign In
              </button>
              <button
                onClick={() => {
                  setSuccess(false)
                  setEmail('')
                }}
                className="w-full bg-white bg-opacity-10 active:bg-opacity-20 text-white font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Resend Email
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Logo size={48} />
            <span className="text-white text-3xl font-bold">Artistcase</span>
          </div>
          <h1 className="text-white text-2xl font-bold mb-2">Forgot Password?</h1>
          <p className="text-purple-200">Enter your email and we'll send you a reset link</p>
        </div>

        {/* Forgot Password Form */}
        <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl p-8 border border-purple-700 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-white text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white bg-opacity-20 border border-purple-600 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Enter your email"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-3 text-red-200 text-sm">
                {error}
              </div>
            )}

            {/* Info Message */}
            <div className="bg-purple-900 bg-opacity-30 rounded-lg p-3 text-purple-200 text-sm">
              <p>
                <strong className="text-white">Note:</strong> Password reset functionality will be implemented with backend integration. 
                In production, it would be sent to your email address.
              </p>
            </div>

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
                  Sending...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>

          {/* Back to Login Link */}
          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/login')}
              className="text-purple-300 active:text-white font-medium transition-colors text-sm flex items-center justify-center gap-2 mx-auto"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
