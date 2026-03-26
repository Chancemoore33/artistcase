# Artistcase Source Code 2026

## 📦 Source Code Package

This folder contains the complete source code for the Artistcase app as of 2026.

---

## 📁 Folder Structure

```
artistcase source code 2026/
├── app/                    # Next.js pages (11 pages)
│   ├── page.tsx            # Home feed
│   ├── profile/            # Case/Profile page
│   ├── upload/             # Upload page
│   ├── messages/           # Messages page
│   ├── playlist/           # Playlist page
│   ├── livestream/         # Live streaming
│   ├── ai-agent/           # YesAi AI agent
│   ├── stories/            # Stories creation
│   ├── privacy/            # Privacy policy
│   ├── support/            # Support page
│   └── age-policy/         # Age policy
│
├── components/             # React components (12 components)
│   ├── Logo.tsx            # Artistcase logo
│   ├── VideoPlayer.tsx     # Video player
│   ├── LiveStreamPlayer.tsx # Live stream player
│   ├── AIAgent.tsx         # YesAi AI agent
│   ├── ChatMessage.tsx     # Chat message
│   ├── StoriesBar.tsx      # Stories bar
│   ├── FilterSelector.tsx  # Filter selector
│   ├── MusicSelector.tsx   # Music selector
│   └── ...                 # More components
│
├── public/                 # Static assets
│   ├── artistcase-logo.svg # Logo SVG
│   └── manifest.json       # PWA manifest
│
├── utils/                  # Utility functions
│   └── watermark.ts        # Watermark utilities
│
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
├── next.config.js          # Next.js config
├── tailwind.config.js      # Tailwind CSS config
├── capacitor.config.ts     # Capacitor config
└── README.md               # This file
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd "artistcase source code 2026"
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 3. Build for Production

```bash
npm run build
```

### 4. Sync with Capacitor (for mobile)

```bash
npm run cap:sync:ios    # For iOS
npm run cap:sync:android # For Android
```

---

## ✨ Features

- ✅ **TikTok-style video feed** - Vertical video reels
- ✅ **Stories** - Snapchat-style stories
- ✅ **Live streaming** - Watch and create livestreams
- ✅ **YesAi** - AI-powered assistant
- ✅ **Upload** - Post videos with filters and music
- ✅ **Case (Profile)** - Reels-only profile view
- ✅ **Messages** - Direct messaging
- ✅ **Playlist** - Music playlist management
- ✅ **Lyrics** - Search and post song lyrics

---

## 🛠️ Technologies Used

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Capacitor** - Native mobile app framework
- **React** - UI library
- **Framer Motion** - Animation library

---

## 📱 Mobile App

This app is configured for mobile deployment via Capacitor:

- **Bundle ID**: `com.artistcase.app`
- **App Name**: Artistcase
- **Platform**: iOS & Android

---

## 📝 Notes

- Uses mock data for demonstration
- All components are client-side rendered (`'use client'`)
- Static export enabled for Capacitor compatibility
- Logo watermark automatically added to videos
- Purple gradient theme throughout
- Copyright: © 2023 Artistcase

---

## 📄 License

Refer to package.json for license information.

---

**Source Code Saved**: 2026  
**Location**: ~/Desktop/artistcase source code 2026/
