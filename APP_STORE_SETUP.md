# App Store Setup Guide for Artistcase

## Current Status: ⚠️ NOT READY

Your app is currently a **Next.js web application**. To publish to the Apple App Store, you need to convert it to a **native iOS app**.

## Option 1: Use Capacitor (Recommended - Easiest)

Capacitor wraps your Next.js web app into a native iOS app. This is the fastest way to get your app on the App Store.

### Step 1: Install Capacitor

```bash
cd ~/artistcase
npm install @capacitor/core @capacitor/cli @capacitor/ios
npm install @capacitor/camera @capacitor/filesystem @capacitor/network
```

### Step 2: Initialize Capacitor

```bash
npx cap init "Artistcase" "com.artistcase.app"
npx cap add ios
```

### Step 3: Build Your Next.js App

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

### Step 6: Configure in Xcode

1. Set Bundle Identifier: `com.artistcase.app`
2. Set Display Name: `Artistcase`
3. Add app icons (1024x1024 required)
4. Configure signing with your Apple Developer account
5. Set minimum iOS version (recommended: iOS 13.0+)

### Step 7: Build and Archive

1. In Xcode: Product → Archive
2. Upload to App Store Connect
3. Submit for review

## Option 2: React Native (Full Native Rewrite)

This requires rewriting your app in React Native, which gives better performance but takes more time.

## Option 3: Progressive Web App (PWA)

You can publish as a PWA, but it won't be in the App Store - users install it from Safari.

## Required for App Store Submission

### ✅ What You Have:
- Privacy Policy page
- Age Policy page
- Terms of Service
- App functionality

### ❌ What You Still Need:

1. **Apple Developer Account** ($99/year)
   - Sign up at: https://developer.apple.com

2. **App Icons** (Required sizes):
   - 1024x1024 (App Store)
   - 180x180 (iPhone)
   - 120x120 (iPhone)
   - 167x167 (iPad)
   - 152x152 (iPad)

3. **Splash Screen**
   - Various sizes for different devices

4. **Info.plist Configuration**:
   - Camera permission description
   - Photo library permission description
   - Microphone permission (if needed)
   - Location permission (if needed)

5. **App Store Connect Setup**:
   - App name, description, keywords
   - Screenshots (various device sizes)
   - App preview videos
   - Support URL
   - Privacy policy URL

6. **App Store Listing**:
   - App description
   - What's New section
   - Promotional text
   - Keywords
   - Category selection
   - Age rating

7. **Privacy Manifest** (iOS 17+):
   - Required privacy declarations

8. **Testing**:
   - TestFlight beta testing
   - Device testing on real iOS devices

## Quick Start with Capacitor

I can help you set up Capacitor. Would you like me to:
1. Install and configure Capacitor?
2. Create the iOS project structure?
3. Set up app icons and splash screens?
4. Configure permissions and Info.plist?

## Estimated Timeline

- Capacitor Setup: 1-2 hours
- App Store Connect Setup: 1-2 hours
- App Review Process: 1-7 days (Apple review)

## Next Steps

1. **Decide on approach** (Capacitor recommended)
2. **Get Apple Developer Account**
3. **Set up Capacitor** (I can help with this)
4. **Create app assets** (icons, screenshots)
5. **Configure and build**
6. **Submit to App Store**

Would you like me to start setting up Capacitor now?
