# Xcode Setup Guide - Artistcase

## ✅ Xcode is Now Open!

Your iOS project should be open in Xcode. Here's what to do next:

## Step 1: Configure Signing (REQUIRED)

1. **Select the project** in the left sidebar (top item "App")
2. **Select the "App" target** (under TARGETS)
3. **Go to "Signing & Capabilities" tab**
4. **Check "Automatically manage signing"**
5. **Select your Team** (your Apple Developer account)
6. **Bundle Identifier**: Should be `com.artistcase.app`

## Step 2: Add App Icons (REQUIRED)

1. **In Xcode**, go to `ios/App/App/Assets.xcassets`
2. **Click on "AppIcon"**
3. **Add your app icons** in these sizes:
   - **1024x1024** (App Store - REQUIRED!)
   - 180x180 (iPhone 6 Plus and later)
   - 120x120 (iPhone 6 and earlier)
   - 167x167 (iPad Pro 12.9")
   - 152x152 (iPad)

**Tip**: You can use your Artistcase logo. Make sure it's a square image.

## Step 3: Set Deployment Target

1. **Select the project** → **App target**
2. **Go to "General" tab**
3. **Set "iOS Deployment Target"** to **13.0** or higher

## Step 4: Test on Simulator

1. **Select a simulator** from the device dropdown (top toolbar)
2. **Click the Play button** (▶️) or press `Cmd + R`
3. **Wait for the app to build and launch**

## Step 5: Build for App Store

1. **Select "Any iOS Device"** or **"Generic iOS Device"** from device dropdown
2. **Product → Archive**
3. **Wait for archive to complete**
4. **Click "Distribute App"**
5. **Select "App Store Connect"**
6. **Follow the wizard** to upload

## Common Issues

### "No signing certificate found"
- Make sure you're logged into your Apple Developer account in Xcode
- Go to Xcode → Settings → Accounts → Add your Apple ID

### "Bundle identifier already exists"
- Change the bundle ID to something unique like `com.artistcase.app.yourname`

### Build errors
- Make sure you've run `npm run build` before opening in Xcode
- Run `npx cap sync ios` if you make changes to the web app

## Quick Commands

```bash
# After making changes to your web app:
cd ~/artistcase
npm run build
npx cap sync ios

# Then in Xcode, just build again
```

## Next: Android Studio

Android Studio is not installed. To set it up:

1. **Download Android Studio**: https://developer.android.com/studio
2. **Install it**
3. **Then run**: `npx cap open android`

Good luck! 🚀
