#!/bin/bash

echo "🔧 Fixing Build Errors..."
echo ""

# Check if CocoaPods is installed
if ! command -v pod &> /dev/null; then
    echo "❌ CocoaPods not installed"
    echo ""
    echo "Please run in Terminal:"
    echo "  sudo gem install cocoapods"
    echo ""
    echo "Then run this script again."
    exit 1
fi

echo "✅ CocoaPods is installed"
echo ""

# Navigate to iOS App directory
cd ~/artistcase/ios/App

echo "📦 Installing CocoaPods dependencies..."
echo "This may take 2-5 minutes..."
echo ""

pod install

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ CocoaPods dependencies installed!"
    echo ""
    echo "📋 Next steps:"
    echo "1. Close Xcode completely"
    echo "2. Reopen Xcode"
    echo "3. Open: ~/artistcase/ios/App/App.xcworkspace"
    echo "4. Configure signing: Select your Team"
    echo "5. Product → Clean Build Folder"
    echo "6. Build (Cmd + B)"
    echo ""
else
    echo ""
    echo "❌ pod install failed"
    echo "Check the error messages above"
    exit 1
fi
