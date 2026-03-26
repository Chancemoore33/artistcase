# Artistcase Setup Instructions

## Quick Start (Standalone Version)

If you don't have Node.js installed, you can view the app immediately by opening `standalone.html` in your web browser:

1. Navigate to the artistcase folder
2. Double-click `standalone.html` or right-click and "Open With" your browser

This standalone version demonstrates all the key features:
- Video feed with logo watermark
- Live chat with colorful words (Twitch-style)
- Purple and white theme
- Responsive design

## Full Next.js Setup (Recommended)

For the full-featured app with upload, filters, music, and messaging:

### Step 1: Install Node.js

**macOS:**
```bash
# Using Homebrew (recommended)
brew install node

# Or download from https://nodejs.org/
```

**Windows:**
- Download from https://nodejs.org/ and run the installer

**Linux:**
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Or use your package manager
sudo apt install nodejs npm
```

### Step 2: Install Dependencies

```bash
cd ~/artistcase
npm install
```

### Step 3: Run the Development Server

```bash
npm run dev
```

### Step 4: Open in Browser

Open your browser and navigate to:
```
http://localhost:3000
```

## Troubleshooting

### Port 3000 Already in Use

If port 3000 is busy, Next.js will automatically use the next available port (3001, 3002, etc.). Check the terminal output for the actual URL.

### Node.js Not Found

Make sure Node.js is installed and in your PATH:
```bash
node --version
npm --version
```

If these commands don't work, you may need to:
1. Restart your terminal
2. Add Node.js to your PATH
3. Reinstall Node.js

### Dependencies Installation Fails

Try clearing the cache and reinstalling:
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

## Features

- ✅ Video feed (TikTok/Twitch style)
- ✅ Logo watermark on all videos
- ✅ Upload page with filters and music
- ✅ Direct messaging with colorful words
- ✅ Purple and white theme
- ✅ Fully responsive design

## Production Build

To create a production build:

```bash
npm run build
npm start
```

The production build will be optimized and ready to deploy.
