#!/bin/bash

echo "🚀 Setting up Artistcase as a Native Mobile App (iOS & Android)..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "✅ Dependencies installed"
echo ""

# Initialize Capacitor (skip if config already exists)
if [ ! -f "capacitor.config.ts" ] && [ ! -f "capacitor.config.js" ]; then
    echo "🔧 Initializing Capacitor..."
    npx cap init "Artistcase" "com.artistcase.app" --web-dir=out
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to initialize Capacitor"
        exit 1
    fi
    
    echo ""
    echo "✅ Capacitor initialized"
else
    echo "✅ Capacitor config already exists, skipping init"
fi
echo ""

# Add iOS platform
echo "📱 Adding iOS platform..."
npx cap add ios

if [ $? -ne 0 ]; then
    echo "⚠️  Failed to add iOS platform (may need Xcode)"
else
    echo "✅ iOS platform added"
fi

echo ""

# Add Android platform
echo "🤖 Adding Android platform..."
npx cap add android

if [ $? -ne 0 ]; then
    echo "⚠️  Failed to add Android platform (may need Android Studio)"
else
    echo "✅ Android platform added"
fi

echo ""

# Build the app
echo "🏗️ Building Next.js app..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo ""
echo "✅ Build complete"
echo ""

# Sync to platforms
echo "🔄 Syncing to platforms..."
npx cap sync

if [ $? -ne 0 ]; then
    echo "❌ Failed to sync"
    exit 1
fi

echo ""
echo "✅ Sync complete"
echo ""
echo "🎉 Setup complete!"
echo ""
echo "📱 iOS Setup:"
echo "1. Run: npm run cap:open:ios"
echo "2. In Xcode:"
echo "   - Set your Apple Developer Team"
echo "   - Add app icons (1024x1024 required)"
echo "   - Configure signing"
echo "3. Build and run on simulator or device"
echo ""
echo "🤖 Android Setup:"
echo "1. Run: npm run cap:open:android"
echo "2. In Android Studio:"
echo "   - Configure signing (create keystore)"
echo "   - Add app icons"
echo "   - Build APK/AAB"
echo ""
echo "📦 App Store Submission:"
echo "iOS: Product → Archive in Xcode → Upload to App Store Connect"
echo "Android: Build → Generate Signed Bundle → Upload to Google Play Console"
echo ""
