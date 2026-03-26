'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'

// Dynamically import AdMob to handle both web and native
let AdMob: any = null
if (typeof window !== 'undefined') {
  try {
    // Try to import AdMob plugin if available (native apps)
    AdMob = require('@capacitor-community/admob').AdMob
  } catch (e) {
    // Plugin not available (web), will use AdSense instead
    AdMob = null
  }
}

interface AdMobBannerProps {
  adUnitId: string
  adSize?: 'banner' | 'largeBanner' | 'mediumRectangle' | 'fullBanner' | 'leaderboard' | 'smartBanner'
  className?: string
  style?: React.CSSProperties
}

const AdMobBanner: React.FC<AdMobBannerProps> = ({
  adUnitId,
  adSize = 'banner',
  className = '',
  style = {},
}) => {
  const adContainerRef = useRef<HTMLDivElement>(null)
  const [isNative, setIsNative] = useState(false)
  const [adLoaded, setAdLoaded] = useState(false)

  useEffect(() => {
    // Check if running on native platform
    const platform = Capacitor.getPlatform()
    setIsNative(platform === 'ios' || platform === 'android')
  }, [])

  useEffect(() => {
    // Load AdMob ads based on platform
    if (isNative) {
      loadNativeAd()
    } else {
      loadWebAd()
    }
  }, [isNative, adUnitId])

  const loadNativeAd = async () => {
    try {
      // Check if AdMob plugin is available
      if (!AdMob) {
        // AdMob plugin not available, falling back to web ads
        loadWebAd()
        return
      }

      // For native apps, use Capacitor AdMob plugin
      // Initialize AdMob
      await AdMob.initialize({
        requestTrackingAuthorization: true,
        testingDevices: [], // Add test device IDs here for testing
        initializeForTesting: false,
      })

      // Create banner with proper ad size mapping
      const adSizeMap: Record<string, string> = {
        banner: 'BANNER',
        largeBanner: 'LARGE_BANNER',
        mediumRectangle: 'MEDIUM_RECTANGLE',
        fullBanner: 'FULL_BANNER',
        leaderboard: 'LEADERBOARD',
        smartBanner: 'SMART_BANNER',
      }

      const bannerId = await AdMob.createBanner({
        adId: adUnitId,
        adSize: adSizeMap[adSize] || 'BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: false,
      })

      // Show banner
      await AdMob.showBanner({ id: bannerId })
      setAdLoaded(true)
      
      // Listen for ad events
      AdMob.addListener('onBannerAdLoaded', () => {
        // Banner ad loaded successfully
        setAdLoaded(true)
      })

      AdMob.addListener('onBannerAdFailedToLoad', (error: any) => {
        // Banner ad failed to load - handled gracefully
        // Fallback to web ads if native fails
        loadWebAd()
      })
    } catch (error) {
      // Error loading native AdMob ad - handled gracefully
      // Fallback to web ads if native fails
      loadWebAd()
    }
  }

  const loadWebAd = () => {
    // For web, use Google AdSense/AdMob web format
    if (typeof window !== 'undefined' && adContainerRef.current) {
      try {
        // Clear any existing content
        adContainerRef.current.innerHTML = ''

        // Create ad script
        const script = document.createElement('script')
        script.async = true
        script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-app-pub-5050501655661771'
        script.crossOrigin = 'anonymous'
        
        script.onload = () => {
          if (adContainerRef.current) {
            // Create ins element for AdSense
            const ins = document.createElement('ins')
            ins.className = 'adsbygoogle'
            ins.style.display = 'block'
            ins.setAttribute('data-ad-client', 'ca-app-pub-5050501655661771')
            ins.setAttribute('data-ad-slot', '4387618282')
            ins.setAttribute('data-ad-format', 'auto')
            ins.setAttribute('data-full-width-responsive', 'true')

            // Set ad size based on prop
            const sizeMap: Record<string, string> = {
              banner: '320x50',
              largeBanner: '320x100',
              mediumRectangle: '300x250',
              fullBanner: '468x60',
              leaderboard: '728x90',
              smartBanner: 'auto',
            }

            if (adSize !== 'smartBanner') {
              ins.setAttribute('data-ad-format', 'rectangle')
            }

            adContainerRef.current.appendChild(ins)

            // Push ad to AdSense
            try {
              ;((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({})
              setAdLoaded(true)
            } catch (e) {
              // Error pushing ad to AdSense - handled gracefully
            }
          }
        }

        script.onerror = () => {
          // Error loading AdSense script - handled gracefully
        }

        // Only add script if not already present
        if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
          document.head.appendChild(script)
        } else {
          // Script already exists, try to push ad directly
          if (adContainerRef.current) {
            const ins = document.createElement('ins')
            ins.className = 'adsbygoogle'
            ins.style.display = 'block'
            ins.setAttribute('data-ad-client', 'ca-app-pub-5050501655661771')
            ins.setAttribute('data-ad-slot', '4387618282')
            ins.setAttribute('data-ad-format', 'auto')
            ins.setAttribute('data-full-width-responsive', 'true')

            adContainerRef.current.appendChild(ins)
            try {
              ;((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({})
              setAdLoaded(true)
            } catch (e) {
              // Error pushing ad to AdSense - handled gracefully
            }
          }
        }
      } catch (error) {
        // Error loading web AdMob ad - handled gracefully
      }
    }
  }

  // Ad size dimensions
  const getAdDimensions = () => {
    const dimensions: Record<string, { width: string; height: string }> = {
      banner: { width: '100%', height: '50px' },
      largeBanner: { width: '100%', height: '100px' },
      mediumRectangle: { width: '100%', height: '250px' },
      fullBanner: { width: '100%', height: '60px' },
      leaderboard: { width: '100%', height: '90px' },
      smartBanner: { width: '100%', height: 'auto' },
    }
    return dimensions[adSize] || dimensions.banner
  }

  const adDims = getAdDimensions()

  return (
    <div
      ref={adContainerRef}
      className={`flex items-center justify-center bg-transparent ${className}`}
      style={{
        minHeight: adDims.height,
        width: adDims.width,
        ...style,
      }}
    >
      {!adLoaded && (
        <div className="text-gray-400 text-xs text-center py-2">
          Loading ad...
        </div>
      )}
    </div>
  )
}

export default React.memo(AdMobBanner)
