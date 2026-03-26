import type { Metadata } from 'next'
import './globals.css'
import MusicPlayerDashboard from '@/components/MusicPlayerDashboard'
import ErrorBoundary from '@/components/ErrorBoundary'
import MobileBottomNav from '@/components/MobileBottomNav'

export const metadata: Metadata = {
  title: 'Artistcase - Create, Share, Connect',
  description: 'A social platform for artists to share their work with music, filters, and more',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Artistcase',
  },
  manifest: '/manifest.json',
  // Performance optimizations
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/* iOS PWA Meta Tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Artistcase" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        {/* iOS Safe Area Support */}
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover" />
        {/* Preconnect to external domains for faster loading */}
        <link rel="preconnect" href="https://commondatastorage.googleapis.com" />
        <link rel="dns-prefetch" href="https://commondatastorage.googleapis.com" />
        {/* Preconnect to Google AdSense */}
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        {/* Optimize font loading */}
        <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* AdMob/AdSense Configuration */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-app-pub-5050501655661771"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex flex-col min-h-screen pb-20" style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
        <ErrorBoundary>
          {children}
          <MobileBottomNav />
          <MusicPlayerDashboard />
        </ErrorBoundary>
      </body>
    </html>
  )
}
