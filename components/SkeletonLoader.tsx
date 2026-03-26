'use client'

import React from 'react'

interface SkeletonLoaderProps {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular' | 'video'
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  className = '',
  variant = 'rectangular',
}) => {
  const baseClasses = 'animate-pulse bg-gradient-to-r from-purple-800 via-purple-600 to-purple-800 bg-[length:200%_100%] animate-shimmer'
  
  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full aspect-square',
    rectangular: 'rounded-lg',
    video: 'rounded-lg aspect-[9/16]',
  }

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={{
        backgroundSize: '200% 100%',
        animation: 'shimmer 2s infinite linear',
      }}
    />
  )
}

interface VideoSkeletonProps {
  count?: number
}

export const VideoSkeleton: React.FC<VideoSkeletonProps> = ({ count = 1 }) => {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="relative">
          <SkeletonLoader variant="video" className="w-full" />
          <div className="absolute bottom-4 left-4 right-4 space-y-2">
            <SkeletonLoader variant="text" className="w-3/4 h-3" />
            <SkeletonLoader variant="text" className="w-1/2 h-3" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default SkeletonLoader
