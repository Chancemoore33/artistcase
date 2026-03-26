# Native iOS App Setup - Artistcase

## ✅ What I've Done

1. ✅ Configured Next.js for static export (required for Capacitor)
2. ✅ Added Capacitor dependencies to package.json
3. ✅ Created Capacitor configuration file
4. ✅ Updated .gitignore for native app files

## 🚀 Next Steps to Complete Setup

### Step 1: Install Dependencies

```bash
cd ~/artistcase
npm install
```

### Step 2: Initialize Capacitor iOS Project

```bash
npx cap init "Artistcase" "com.artistcase.app" --web-dir=out
npx cap add ios
```

### Step 3: Build Your App

```bash
npm run build
```

### Step 4: Sync to iOS

```bash
npx cap sync ios
```

### Step 5: Open in Xcode

```bash
npx cap open ios
```

## 📱 Xcode Configuration

Once Xcode opens, you'll need to:

1. **Set Bundle Identifier**: `com.artistcase.app`
2. **Set Display Name**: `Artistcase`
3. **Configure Signing**:
   - Select your Team (Apple Developer account)
   - Enable "Automatically manage signing"
4. **Set Deployment Target**: iOS 13.0 or higher
5. **Add App Icons**:
   - Go to Assets.xcassets → AppIcon
   - Add all required icon sizes (see below)

## 🎨 Required App Icons

You need to create and add these icon sizes:

- **App Store**: 1024x1024 (required)
- **iPhone**: 
  - 180x180 (iPhone 6 Plus and later)
  - 120x120 (iPhone 6 and earlier)
- **iPad**:
  - 167x167 (iPad Pro)
  - 152x152 (iPad)

## 📸 Splash Screen

The splash screen is configured in `capacitor.config.ts` with purple background (#9333ea). You can customize it later.

## 🔐 Permissions

The following permissions are configured:
- **Camera**: For taking photos/videos
- **Photo Library**: For selecting existing media
- **Network**: For API calls

## 🏗️ Build Commands

After setup, use these commands:

```bash
# Build web app
npm run build

# Sync to iOS
npx cap sync ios

# Open in Xcode
npx cap open ios
```

## 📦 App Store Requirements Checklist

- [ ] Apple Developer Account ($99/year)
- [ ] App icons (all sizes)
- [ ] Splash screen assets
- [ ] App Store screenshots
- [ ] App description and metadata
- [ ] Privacy policy URL (you have this!)
- [ ] Age policy URL (you have this!)
- [ ] TestFlight beta testing
- [ ] App Store Connect setup

## 🎯 Current Status

- ✅ Web app is ready
- ✅ Capacitor configured
- ⏳ Need to run setup commands
- ⏳ Need to configure in Xcode
- ⏳ Need app icons
- ⏳ Need Apple Developer account

## 🚨 Important Notes

1. **Static Export**: The app is now configured for static export. Some Next.js features (like API routes) won't work. If you need backend functionality, you'll need a separate API server.

2. **Routing**: Client-side routing should work fine with Next.js router.

3. **Images**: Images are set to unoptimized for static export. For production, consider using a CDN.

4. **Build Process**: Always run `npm run build` before `npx cap sync ios` to ensure the latest changes are included.

Would you like me to:
1. Create a script to automate the setup?
2. Generate placeholder app icons?
3. Add more native features (push notifications, etc.)?
