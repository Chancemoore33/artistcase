#!/bin/bash

echo "📸 Screenshot Helper for App Store"
echo ""

# Check if simulator is running
SIMULATOR_RUNNING=$(xcrun simctl list devices | grep "Booted" | wc -l)

if [ "$SIMULATOR_RUNNING" -eq 0 ]; then
    echo "⚠️  No iOS Simulator is currently running"
    echo ""
    echo "To take screenshots:"
    echo "1. Open Xcode"
    echo "2. Select a simulator (iPhone 15 Pro Max recommended for 6.7\" screenshots)"
    echo "3. Run your app (▶️)"
    echo "4. Navigate through your app to show key features"
    echo "5. Take screenshots:"
    echo "   - Cmd + S in simulator"
    echo "   - Or: Device → Screenshot in simulator menu"
    echo ""
    echo "Required screenshot sizes:"
    echo "  - iPhone 6.7\" (1290 x 2796) - REQUIRED"
    echo "  - iPhone 6.5\" (1242 x 2688)"
    echo "  - iPhone 5.5\" (1242 x 2208)"
    echo ""
    echo "Screenshots should show:"
    echo "  - Home feed with videos"
    echo "  - Stories bar"
    echo "  - Upload page"
    echo "  - Profile page"
    echo "  - Messages/Chat"
    echo ""
else
    echo "✅ Simulator is running!"
    echo ""
    echo "To take screenshots:"
    echo "1. Navigate through your app"
    echo "2. Press Cmd + S in simulator"
    echo "3. Screenshots save to Desktop"
    echo ""
fi

# Create screenshots directory
mkdir -p ~/artistcase/app-screenshots
echo "📁 Screenshots will be organized in: ~/artistcase/app-screenshots"
echo ""

# Provide instructions for organizing screenshots
cat << 'EOF'
📋 Screenshot Organization Guide:

After taking screenshots, organize them:

1. iPhone 6.7" Display (1290 x 2796):
   - Home feed
   - Upload page
   - Profile page
   - Messages

2. iPhone 6.5" Display (1242 x 2688):
   - Same screens as above

3. iPhone 5.5" Display (1242 x 2208):
   - Same screens as above

4. iPad Pro 12.9" (2048 x 2732) - if supporting iPad:
   - Landscape versions of key screens

💡 Tips:
- Show your app's best features
- Make sure text is readable
- Show the purple theme
- Include the logo watermark visible
- Show stories, videos, and chat features

EOF
