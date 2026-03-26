# 📱 Mobile App Layout & Screenshots Guide

## 🎯 Mobile Dashboard Navigation

The mobile app features a **bottom navigation bar** that appears on all mobile screens (hidden on desktop):

### Bottom Navigation Bar (Fixed at Bottom)

```
┌─────────────────────────────────────┐
│                                     │
│         Main Content Area           │
│         (Videos, Feed, etc)         │
│                                     │
│                                     │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│  🏠     💬     [LOGO]     ❤️     👤  │
│ Home  Messages  Create  Liked Profile│
└─────────────────────────────────────┘
```

### Navigation Items:

1. **🏠 Home** - Navigate to home feed (TikTok-style videos)
2. **💬 Messages** - Direct messaging
3. **[LOGO]** - Artistcase logo button (center, elevated, purple gradient)
   - Clicking opens the Create Menu
4. **❤️ Liked** - View posts you've liked
5. **👤 Profile** - User profile page

---

## 🎨 Create Menu (Opens from Logo Button)

When you tap the center Artistcase logo button, a menu slides up from the bottom:

```
┌─────────────────────────────────────┐
│         ━━━ (Handle Bar)           │
│                                     │
│  Create                        ✕   │
│  ─────────────────────────────────  │
│                                     │
│  ┌─────────┐  ┌─────────┐         │
│  │  📡     │  │  📷     │         │
│  │ Stream  │  │ Upload  │         │
│  │  Live   │  │ Photo   │         │
│  └─────────┘  └─────────┘         │
│                                     │
│  ┌─────────┐  ┌─────────┐         │
│  │  📝     │  │  🎬     │         │
│  │Stream-  │  │ Upload  │         │
│  │ Text    │  │ Video   │         │
│  └─────────┘  └─────────┘         │
│                                     │
│  ┌─────────┐  ┌─────────┐         │
│  │  📸     │  │  🎵     │         │
│  │ Create  │  │ Upload  │         │
│  │ Swipe   │  │  Song   │         │
│  └─────────┘  └─────────┘         │
│                                     │
└─────────────────────────────────────┘
```

### Create Menu Options:

1. **📡 Stream Live** - Go live streaming
2. **📷 Upload Photo** - Upload photos
3. **📝 Stream-Text** - Create text/lyrics posts
4. **🎬 Upload Video** - Upload videos
5. **📸 Create Swipe** - Create stories (Snapchat-style)
6. **🎵 Upload Song** - Upload music

---

## 📱 Home Page Layout (Mobile)

```
┌─────────────────────────────────────┐
│  [Logo] Artistcase    🔔   🎤       │ ← Top Nav
├─────────────────────────────────────┤
│  [Stories Bar - Horizontal Scroll]  │
├─────────────────────────────────────┤
│                                     │
│         ┌─────────────┐            │
│         │             │            │
│         │   Video     │            │
│         │   Player    │            │
│         │             │            │
│         └─────────────┘            │
│                                     │
│         @username                   │
│         Description...              │
│                                     │
│         ❤️  💬  🔄  📤              │ ← Action buttons
│                                     │
│         [Video feed scrollable]     │
│                                     │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│  🏠     💬     [LOGO]     ❤️     👤  │ ← Bottom Nav
└─────────────────────────────────────┘
```

---

## 💬 Messages Page Layout (Mobile)

```
┌─────────────────────────────────────┐
│  ← [Logo] Artistcase                │ ← Top Nav
├─────────────────────────────────────┤
│                                     │
│  Conversation List:                 │
│                                     │
│  👤 User 1                          │
│     Last message...                 │
│  ─────────────────────────────────  │
│                                     │
│  👤 User 2                          │
│     Another message...              │
│  ─────────────────────────────────  │
│                                     │
│  [Scrollable list]                  │
│                                     │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│  🏠     💬     [LOGO]     ❤️     👤  │ ← Bottom Nav
└─────────────────────────────────────┘
```

---

## ❤️ Liked Posts Page Layout (Mobile)

```
┌─────────────────────────────────────┐
│  ←  Liked Posts                     │ ← Header
├─────────────────────────────────────┤
│                                     │
│         ┌─────────────┐            │
│         │             │            │
│         │   Video     │            │
│         │   Player    │            │
│         │             │            │
│         └─────────────┘            │
│                                     │
│         @username                   │
│         ❤️  💬  🔄  📤              │
│                                     │
│  [Swipe up/down to navigate]       │
│                                     │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│  🏠     💬     [LOGO]     ❤️     👤  │ ← Bottom Nav
└─────────────────────────────────────┘
```

---

## 👤 Profile Page Layout (Mobile)

```
┌─────────────────────────────────────┐
│  [Logo] Artistcase                  │ ← Top Nav
├─────────────────────────────────────┤
│                                     │
│         Profile Header              │
│         @username                   │
│         Followers | Following       │
│                                     │
│  ┌─────┐ ┌─────┐ ┌─────┐          │
│  │Video│ │Video│ │Video│          │
│  │  1  │ │  2  │ │  3  │          │
│  └─────┘ └─────┘ └─────┘          │
│                                     │
│  ┌─────┐ ┌─────┐ ┌─────┐          │
│  │Video│ │Video│ │Video│          │
│  │  4  │ │  5  │ │  6  │          │
│  └─────┘ └─────┘ └─────┘          │
│                                     │
│  [Video grid - 2-3 columns]        │
│                                     │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│  🏠     💬     [LOGO]     ❤️     👤  │ ← Bottom Nav
└─────────────────────────────────────┘
```

---

## 🎨 Visual Styling

### Colors:
- **Purple gradient**: Bottom nav background (`bg-purple-900`)
- **Logo button**: Purple to pink gradient (`from-purple-500 to-pink-500`)
- **Active tabs**: Purple highlight (`text-purple-300`)
- **Inactive tabs**: Gray (`text-gray-400`)

### Features:
- ✅ Fixed at bottom of screen
- ✅ Always visible while scrolling
- ✅ Hidden on desktop (`md:hidden`)
- ✅ Safe area support for notches
- ✅ Smooth transitions and animations
- ✅ Touch-friendly button sizes

---

## 📸 To Take Actual Screenshots:

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Access on mobile device**:
   ```
   http://192.168.0.79:3000
   ```

3. **Or use browser DevTools**:
   - Open Chrome/Firefox DevTools (F12)
   - Toggle device toolbar (Cmd+Shift+M)
   - Select mobile device (iPhone/Android)
   - Take screenshots with Cmd+Shift+P → "Capture screenshot"

---

**Note**: The mobile dashboard is fully implemented and will appear once the server is running and viewed on a mobile device or in mobile viewport!
