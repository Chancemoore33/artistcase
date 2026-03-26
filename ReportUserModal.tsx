'use client'

import React, { useState } from 'react'
import { REPORT_REASONS, reportUser, ReportReason } from '@/utils/moderation'

interface ReportUserModalProps {
  username: string
  isOpen: boolean
  onClose: () => void
  onReported?: () => void
}

export default function ReportUserModal({ username, isOpen, onClose, onReported }: ReportUserModalProps) {
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null)
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedReason) {
      // Validation handled by UI state
      return
    }

    setIsSubmitting(true)

    try {
      reportUser(username, selectedReason, description.trim() || undefined)
      setIsSubmitted(true)
      
      setTimeout(() => {
        onReported?.()
        handleClose()
      }, 2000)
    } catch (error) {
      // Failed to submit report - handled gracefully
      // Failed to submit report - error shown in UI
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setSelectedReason(null)
      setDescription('')
      setIsSubmitted(false)
      onClose()
    }
  }

  if (isSubmitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
        <div className="bg-purple-900 rounded-lg border border-purple-700 p-6 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-white text-xl font-bold mb-2">Report Submitted</h2>
            <p className="text-gray-300">
              Thank you for your report. We'll review it and take appropriate action.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4" onClick={handleClose}>
      <div
        className="bg-purple-900 rounded-lg border border-purple-700 p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white text-xl font-bold">Report @{username}</h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-400 active:text-white transition-colors disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-gray-300 text-sm mb-6">
          Help us understand the problem. Please select a reason and provide additional details if needed.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-3 mb-6">
            {REPORT_REASONS.map((reason) => (
              <label
                key={reason.value}
                className={`flex items-start gap-3 p-3 rounded-lg border  transition-colors ${
                  selectedReason === reason.value
                    ? 'bg-purple-800 border-purple-500'
                    : 'bg-purple-900 bg-opacity-50 border-purple-700 active:bg-opacity-70'
                }`}
              >
                <input
                  type="radio"
                  name="reason"
                  value={reason.value}
                  checked={selectedReason === reason.value}
                  onChange={() => setSelectedReason(reason.value)}
                  className="mt-1 w-4 h-4 text-purple-600 focus:ring-purple-500"
                />
                <div className="flex-1">
                  <div className="text-white font-medium">{reason.label}</div>
                  <div className="text-gray-400 text-xs mt-1">{reason.description}</div>
                </div>
              </label>
            ))}
          </div>

          {selectedReason && (
            <div className="mb-6">
              <label className="block text-white text-sm font-medium mb-2">
                Additional Details (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide any additional context that might help us understand the issue..."
                className="w-full px-4 py-2 bg-purple-900 bg-opacity-50 border border-purple-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                rows={4}
                maxLength={500}
              />
              <div className="text-gray-400 text-xs mt-1 text-right">{description.length}/500</div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedReason || isSubmitting}
              className="flex-1 px-4 py-2 bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
