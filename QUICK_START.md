# Quick Start Guide

## Option 1: Full App (Recommended - Has All Features)

### Step 1: Install Node.js

**macOS (using Homebrew):**
```bash
brew install node
```

**Or download from:**
https://nodejs.org/

### Step 2: Start the App

```bash
cd ~/artistcase
./start.sh
```

Or manually:
```bash
cd ~/artistcase
npm install
npm run dev
```

### Step 3: Open in Browser

Open: **http://localhost:3000**

---

## Option 2: Standalone Version (Limited Features)

The standalone HTML file has been opened in your browser, but it only shows basic features.

To see all features (Stories, Profile, Tags, Mentions, etc.), use Option 1 above.

---

## Features Available in Full App:

✅ Video Feed (TikTok/Twitch style)
✅ Stories with floating bubbles
✅ Status indicators (active/inactive)
✅ Tags and Mentions
✅ Profile page with uploads and liked reels
✅ Direct messaging with colorful words
✅ Upload with filters and music
✅ Logo watermark on all content
✅ Purple and white theme

---

## Troubleshooting

**Port already in use?**
- Next.js will automatically use the next available port (3001, 3002, etc.)
- Check the terminal for the actual URL

**Dependencies not installing?**
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```
