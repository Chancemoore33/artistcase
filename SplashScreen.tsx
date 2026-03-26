'use client'

import React, { useEffect, useState, useMemo } from 'react'
import Logo from './Logo'

interface SplashScreenProps {
  onComplete?: () => void
  duration?: number
}

// Generate stable particle positions
const generateParticles = (count: number) => {
  return Array.from({ length: count }, (_, i) => {
    const seed = i * 123.456 // Stable seed based on index
    const random = (offset: number) => {
      const x = Math.sin((seed + offset) * 12.9898) * 43758.5453
      return x - Math.floor(x)
    }
    return {
      left: random(1) * 100,
      top: random(2) * 100,
      width: random(3) * 60 + 20,
      height: random(4) * 60 + 20,
      opacity: 0.3 + random(5) * 0.4,
      delay: random(6) * 3,
      duration: 3 + random(7) * 4,
    }
  })
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete, duration = 2000 }) => {
  const [isVisible, setIsVisible] = useState(true)
  const [logoScale, setLogoScale] = useState(0)
  const [opacity, setOpacity] = useState(0)
  
  // Generate particles once with stable positions
  const particles = useMemo(() => generateParticles(20), [])

  useEffect(() => {
    // Animate logo entrance
    const logoTimer = setTimeout(() => {
      setLogoScale(1)
      setOpacity(1)
    }, 100)

    // Hide splash after duration
    const hideTimer = setTimeout(() => {
      setIsVisible(false)
      if (onComplete) {
        onComplete()
      }
    }, duration)

    return () => {
      clearTimeout(logoTimer)
      clearTimeout(hideTimer)
    }
  }, [onComplete, duration])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-purple-900 via-purple-800 via-indigo-900 to-purple-900 overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((particle, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-splash-float"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              width: `${particle.width}px`,
              height: `${particle.height}px`,
              background: `radial-gradient(circle, rgba(147, 51, 234, ${particle.opacity}), transparent)`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500 rounded-full blur-3xl opacity-30 animate-splash-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-20 animate-splash-pulse-glow" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-pink-500 rounded-full blur-3xl opacity-25 animate-splash-pulse-glow" style={{ animationDelay: '0.5s' }} />

      {/* Animated grid lines */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 animate-grid-move" style={{
          backgroundImage: `
            linear-gradient(rgba(147, 51, 234, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(147, 51, 234, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }} 
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Logo with animations */}
        <div
          className="relative"
          style={{
            transform: `scale(${logoScale}) rotate(${logoScale * 360}deg)`,
            opacity,
            transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          {/* Glow effect around logo */}
          <div className="absolute inset-0 animate-glow" style={{ 
            filter: 'blur(20px)',
            opacity: 0.6,
          }}>
            <Logo size={120} />
          </div>
          
          {/* Main logo */}
          <div className="relative animate-pulse-glow">
            <Logo size={120} className="drop-shadow-2xl" />
          </div>

          {/* Orbiting particles around logo */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-400 rounded-full animate-orbit"
              style={{
                transform: `translate(-50%, -50%) rotate(${i * 60}deg) translateY(-80px)`,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>

        {/* App name with gradient animation */}
        <h1
          className="mt-8 text-5xl font-bold animate-gradient-text"
          style={{
            opacity,
            transition: 'opacity 0.8s ease-in-out 0.3s',
            background: 'linear-gradient(90deg, #9333ea, #c084fc, #f0abfc, #ec4899, #9333ea)',
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'gradient-text 3s ease infinite',
          }}
        >
          Artistcase
        </h1>

        {/* Loading dots */}
        <div
          className="mt-6 flex gap-2"
          style={{
            opacity,
            transition: 'opacity 0.8s ease-in-out 0.5s',
          }}
        >
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-3 h-3 bg-purple-400 rounded-full animate-bounce"
              style={{
                animationDelay: `${i * 0.2}s`,
                animationDuration: '1s',
              }}
            />
          ))}
        </div>
      </div>

    </div>
  )
}

export default SplashScreen
