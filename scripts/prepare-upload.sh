#!/bin/bash

echo "🚀 Preparing Artistcase for App Store Upload..."
echo ""

# Load Node.js
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Build the app
echo "📦 Building Next.js app..."
cd ~/artistcase
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✅ Build complete"
echo ""

# Sync to iOS
echo "🔄 Syncing to iOS..."
npx cap sync ios

if [ $? -ne 0 ]; then
    echo "❌ Sync failed"
    exit 1
fi

echo "✅ Sync complete"
echo ""

# Check signing status
echo "📋 Next steps in Xcode:"
echo ""
echo "1. Open Xcode (if not already open)"
echo "2. Xcode → Settings → Accounts"
echo "   → Add your Apple Developer account"
echo ""
echo "3. In project:"
echo "   → Select 'App' target"
echo "   → Signing & Capabilities"
echo "   → Select your Team"
echo ""
echo "4. Product → Archive"
echo ""
echo "5. Distribute App → App Store Connect"
echo ""
echo "✅ App is ready for upload!"
echo ""
