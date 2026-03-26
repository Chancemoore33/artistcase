#!/bin/bash

echo "🔧 Fixing Xcode Project - Complete Setup"
echo ""

# Load Node.js
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

cd ~/artistcase

echo "📦 Step 1: Building Next.js app..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo ""
echo "🔄 Step 2: Syncing to iOS..."
npx cap sync ios

if [ $? -ne 0 ]; then
    echo "❌ Sync failed"
    exit 1
fi

echo ""
echo "📋 Step 3: Checking CocoaPods..."
cd ios/App

if [ ! -d "Pods" ]; then
    echo "⚠️  CocoaPods not installed"
    echo ""
    echo "Please run in Terminal:"
    echo "  sudo gem install cocoapods"
    echo "  cd ~/artistcase/ios/App"
    echo "  pod install"
    echo ""
    echo "Then close and reopen Xcode"
else
    echo "✅ CocoaPods dependencies found"
fi

echo ""
echo "✅ Project prepared!"
echo ""
echo "📱 Next steps in Xcode:"
echo "1. Open: ~/artistcase/ios/App/App.xcworkspace"
echo "2. Signing & Capabilities → Select your Team"
echo "3. Product → Clean Build Folder"
echo "4. Build (Cmd + B)"
echo ""
