#!/bin/bash

# Artistcase - App Store Upload Script
# This script prepares and uploads your app to App Store Connect

set -e

echo "🚀 Artistcase - App Store Upload"
echo "=================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check if in correct directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: Must run from project root directory${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Step 1: Building Next.js app...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build failed! Please fix errors and try again.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build successful!${NC}"
echo ""

echo -e "${BLUE}📱 Step 2: Syncing with Capacitor...${NC}"
npx cap sync ios

echo -e "${GREEN}✅ Sync complete!${NC}"
echo ""

echo -e "${BLUE}☕ Step 3: Checking CocoaPods...${NC}"
if ! command -v pod &> /dev/null; then
    echo -e "${YELLOW}⚠️  CocoaPods not found. Installing...${NC}"
    sudo gem install cocoapods
fi

echo -e "${BLUE}📚 Step 4: Installing Pods...${NC}"
cd ios/App
pod install
cd ../..

echo -e "${GREEN}✅ Pods installed!${NC}"
echo ""

echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ Preparation Complete!${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${BLUE}📋 Next Steps in Xcode:${NC}"
echo ""
echo -e "${YELLOW}1. Select Device:${NC}"
echo "   • Top toolbar → Select 'Any iOS Device' (NOT simulator)"
echo ""
echo -e "${YELLOW}2. Configure Signing:${NC}"
echo "   • Click 'App' in left sidebar"
echo "   • Select 'App' under TARGETS"
echo "   • Go to 'Signing & Capabilities' tab"
echo "   • Check 'Automatically manage signing'"
echo "   • Select your Team (Apple Developer account)"
echo ""
echo -e "${YELLOW}3. Clean Build:${NC}"
echo "   • Product → Clean Build Folder (Shift + Cmd + K)"
echo ""
echo -e "${YELLOW}4. Archive:${NC}"
echo "   • Product → Archive"
echo "   • Wait 2-5 minutes for build"
echo ""
echo -e "${YELLOW}5. Upload to App Store:${NC}"
echo "   • In Organizer window, click 'Distribute App'"
echo "   • Select 'App Store Connect'"
echo "   • Click 'Next' through options"
echo "   • Click 'Upload'"
echo "   • Wait 5-10 minutes for upload"
echo ""
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

read -p "Press Enter to open Xcode..."
echo ""

echo -e "${GREEN}🚀 Opening Xcode...${NC}"
npx cap open ios

echo ""
echo -e "${GREEN}✅ Xcode opened! Follow the steps above to upload.${NC}"
echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}📱 Quick Upload Steps in Xcode:${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}1. Select Device (IMPORTANT!):${NC}"
echo "   • Top toolbar → Select 'Any iOS Device'"
echo "   • ❌ NOT a simulator!"
echo ""
echo -e "${YELLOW}2. Configure Signing:${NC}"
echo "   • Click 'App' in left sidebar"
echo "   • Select 'App' under TARGETS"
echo "   • 'Signing & Capabilities' tab"
echo "   • Check 'Automatically manage signing'"
echo "   • Select your Team (Apple Developer account)"
echo ""
echo -e "${YELLOW}3. Clean Build:${NC}"
echo "   • Product → Clean Build Folder (Shift + Cmd + K)"
echo ""
echo -e "${YELLOW}4. Archive:${NC}"
echo "   • Product → Archive"
echo "   • Wait 2-5 minutes"
echo ""
echo -e "${YELLOW}5. Upload:${NC}"
echo "   • In Organizer → 'Distribute App'"
echo "   • Select 'App Store Connect' → Next"
echo "   • Select 'Upload' → Next"
echo "   • Click 'Upload' → Wait 5-10 minutes"
echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}📝 After Upload:${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  1. Wait 10-30 minutes for build to process"
echo "  2. Go to: https://appstoreconnect.apple.com"
echo "  3. Select your app → '1.0 Prepare for Submission'"
echo "  4. Complete required fields (see EASY_UPLOAD.md)"
echo "  5. Submit for review"
echo ""
echo -e "${GREEN}✅ All ready! Your app will be uploaded soon!${NC}"
echo ""
