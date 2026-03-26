'use client'

import React from 'react'

interface DeleteConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  message?: string
  itemType?: string
}

export default function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete Item',
  message = 'Are you sure you want to delete this? This action cannot be undone.',
  itemType = 'item',
}: DeleteConfirmModalProps) {
  if (!isOpen) return null

  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-60 z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
        <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-sm w-full border border-purple-700">
          {/* Header */}
          <div className="p-6 border-b border-purple-700">
            <h3 className="text-white text-xl font-bold">{title}</h3>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-300 mb-6">{message}</p>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 min-h-[44px] bg-gray-700 active:bg-gray-600 text-white rounded-lg font-medium transition-colors touch-manipulation"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 px-4 py-3 min-h-[44px] bg-red-600 active:bg-red-700 text-white rounded-lg font-medium transition-colors touch-manipulation"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
