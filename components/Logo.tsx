'use client'

import React from 'react'

interface LogoProps {
  size?: number
  className?: string
}

const Logo: React.FC<LogoProps> = ({ size = 40, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Briefcase body with gradient */}
      <defs>
        <linearGradient id="briefcaseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9333ea" />
          <stop offset="30%" stopColor="#7e22ce" />
          <stop offset="60%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#f0abfc" />
        </linearGradient>
        <linearGradient id="innerTriangleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>
      </defs>
      
      {/* Briefcase body */}
      <rect
        x="15"
        y="25"
        width="70"
        height="60"
        rx="8"
        ry="8"
        fill="url(#briefcaseGradient)"
      />
      
      {/* Handle */}
      <path
        d="M 30 25 Q 50 15 70 25"
        stroke="url(#briefcaseGradient)"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Depth layers */}
      <rect
        x="18"
        y="28"
        width="64"
        height="54"
        rx="6"
        ry="6"
        fill="rgba(0, 0, 0, 0.1)"
      />
      
      {/* White triangle */}
      <polygon
        points="50,40 30,70 70,70"
        fill="white"
      />
      
      {/* Inner pink triangle */}
      <polygon
        points="50,50 38,68 62,68"
        fill="url(#innerTriangleGradient)"
      />
    </svg>
  )
}

export default Logo
