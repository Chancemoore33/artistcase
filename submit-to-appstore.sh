#!/bin/bash

# Artistcase - Automated App Store Submission Script
# This script prepares your app for App Store submission

set -e

echo "🚀 Artistcase - App Store Submission Preparation"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: Must run from project root directory${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Step 1: Building Next.js app...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build failed! Please fix errors and try again.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Step 2: Syncing with Capacitor...${NC}"
npx cap sync ios

echo -e "${GREEN}✅ Step 3: Checking CocoaPods...${NC}"
if ! command -v pod &> /dev/null; then
    echo -e "${YELLOW}⚠️  CocoaPods not found. Installing...${NC}"
    sudo gem install cocoapods
fi

echo -e "${GREEN}✅ Step 4: Installing Pods...${NC}"
cd ios/App
pod install
cd ../..

echo -e "${GREEN}✅ Step 5: Opening Xcode...${NC}"
echo -e "${YELLOW}📝 Next steps in Xcode:${NC}"
echo "   1. Select 'Any iOS Device' (not simulator)"
echo "   2. Product → Clean Build Folder (Shift+Cmd+K)"
echo "   3. Product → Archive"
echo "   4. In Organizer: Distribute App → App Store Connect"
echo "   5. Follow prompts to upload"
echo ""

echo -e "${GREEN}✅ Preparation complete!${NC}"
echo ""
echo -e "${YELLOW}📋 App Store Connect Checklist:${NC}"
echo "   [ ] Screenshots uploaded (3+ for each device size)"
echo "   [ ] App description written"
echo "   [ ] Keywords added"
echo "   [ ] Support URL provided"
echo "   [ ] Privacy policy URL provided"
echo "   [ ] App icon uploaded (1024x1024)"
echo "   [ ] Age rating completed"
echo "   [ ] Build selected"
echo "   [ ] Review information filled"
echo "   [ ] Submit for review"
echo ""

echo -e "${GREEN}🎉 Ready to submit! Opening Xcode now...${NC}"
npx cap open ios
