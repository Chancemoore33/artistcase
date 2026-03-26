# Artistcase - Source Code Index

## 📦 Source Code Archive

**Archive Location**: `/Users/chancemoore/Artistcase/artistcase-source-code.tar.gz`

This archive contains all source code files excluding:
- `node_modules/` (dependencies - install with `npm install`)
- `.next/` (build output)
- `out/` (static export)
- `ios/` (native iOS project)
- `android/` (native Android project)
- `.git/` (version control)

---

## 📁 Project Structure

### Core Application Files

```
Artistcase/
├── app/                          # Next.js App Router pages
│   ├── page.tsx                  # Home feed page
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   ├── profile/                  # Case/Profile page
│   │   └── page.tsx
│   ├── upload/                    # Upload page
│   │   └── page.tsx
│   ├── messages/                  # Messages page
│   │   └── page.tsx
│   ├── playlist/                  # Playlist page
│   │   └── page.tsx
│   ├── livestream/                # Livestream page
│   │   └── page.tsx
│   ├── stories/                   # Stories
│   │   └── create/
│   │       └── page.tsx
│   ├── privacy/                   # Privacy policy
│   │   └── page.tsx
│   ├── support/                   # Support page
│   │   └── page.tsx
│   └── age-policy/                # Age policy
│       └── page.tsx
│
├── components/                    # React components
│   ├── Logo.tsx                   # Artistcase logo
│   ├── VideoPlayer.tsx            # Video player component
│   ├── LiveStreamPlayer.tsx       # Livestream player
│   ├── ChatMessage.tsx            # Chat message component
│   ├── StoriesBar.tsx              # Stories bar component
│   ├── StoriesBubble.tsx            # Story bubble component
│   ├── StoryViewer.tsx             # Story viewer component
│   ├── FilterSelector.tsx          # Filter selector
│   ├── MusicSelector.tsx           # Music selector
│   ├── PlaylistManager.tsx         # Playlist manager
│   ├── LyricsPost.tsx              # Lyrics post component
│   └── Footer.tsx                  # Footer component
│
├── public/                        # Static assets
│   ├── artistcase-logo.svg        # Logo SVG
│   └── manifest.json              # PWA manifest
│
├── utils/                         # Utility functions
│   └── watermark.ts               # Watermark utilities
│
├── package.json                   # Dependencies & scripts
├── package-lock.json              # Locked dependencies
├── tsconfig.json                  # TypeScript config
├── next.config.js                 # Next.js config
├── tailwind.config.js             # Tailwind CSS config
├── postcss.config.js              # PostCSS config
├── capacitor.config.ts            # Capacitor config
└── README.md                      # Project README
```

---

## 🔑 Key Files

### Configuration Files
- `package.json` - Dependencies and npm scripts
- `tsconfig.json` - TypeScript configuration
- `next.config.js` - Next.js configuration (static export enabled)
- `tailwind.config.js` - Tailwind CSS configuration
- `capacitor.config.ts` - Capacitor mobile app configuration

### Main Application Pages
- `app/page.tsx` - Home feed with video reels and stories
- `app/profile/page.tsx` - User profile/case page
- `app/upload/page.tsx` - Video upload with filters and music
- `app/messages/page.tsx` - Direct messaging
- `app/playlist/page.tsx` - Music playlist management
- `app/livestream/page.tsx` - Live streaming feature
- `app/stories/create/page.tsx` - Story creation

### Core Components
- `components/Logo.tsx` - Artistcase logo SVG component
- `components/VideoPlayer.tsx` - Video player with watermark
- `components/LiveStreamPlayer.tsx` - Livestream player
- `components/ChatMessage.tsx` - Chat message with colorful styling
- `components/StoriesBar.tsx` - Stories horizontal bar
- `components/FilterSelector.tsx` - Video filter selector
- `components/MusicSelector.tsx` - Music track selector

---

## 🚀 How to Use This Source Code

### 1. Extract Archive
```bash
cd /path/to/destination
tar -xzf artistcase-source-code.tar.gz
cd artistcase
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
```

### 5. Sync with Capacitor (for mobile)
```bash
npm run cap:sync:ios    # For iOS
npm run cap:sync:android # For Android
```

---

## 📋 Technologies Used

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Capacitor** - Native mobile app framework
- **React** - UI library
- **Framer Motion** - Animation library

---

## 🎨 Features Implemented

- ✅ TikTok-style video feed
- ✅ Snapchat-style stories
- ✅ Live streaming
- ✅ Video upload with filters
- ✅ Music playlists
- ✅ Lyrics posts
- ✅ Direct messaging
- ✅ Profile/Case customization
- ✅ Responsive design
- ✅ PWA support

---

## 📝 Notes

- The app uses mock data for demonstration
- All components are client-side rendered (`'use client'`)
- Static export enabled for Capacitor compatibility
- Logo watermark automatically added to videos
- Purple gradient theme throughout

---

## 📄 License

Check the LICENSE file if included, or refer to package.json for license information.

---

**Archive Created**: $(date)
**Location**: `/Users/chancemoore/Artistcase/artistcase-source-code.tar.gz`
