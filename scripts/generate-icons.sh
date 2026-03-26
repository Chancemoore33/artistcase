#!/bin/bash

echo "🎨 Generating App Icons for Artistcase..."
echo ""

# Create icons directory
mkdir -p ~/artistcase/app-icons
cd ~/artistcase/app-icons

echo "📐 Creating icon sizes..."
echo ""

# Function to create icon using ImageMagick or sips
create_icon() {
    local size=$1
    local filename=$2
    
    # Try using sips (built into macOS)
    if command -v sips &> /dev/null; then
        # Create a base 1024x1024 icon first
        if [ ! -f "icon-1024.png" ]; then
            echo "Creating base 1024x1024 icon..."
            # Create a purple gradient background with the logo concept
            # We'll use a simple approach - create colored squares
            python3 << EOF
from PIL import Image, ImageDraw
import os

# Create 1024x1024 icon
size = 1024
img = Image.new('RGB', (size, size), color='#9333ea')
draw = ImageDraw.Draw(img)

# Draw a simple briefcase-like shape
# Body
body_margin = size * 0.15
body_width = size * 0.7
body_height = size * 0.6
draw.rounded_rectangle(
    [body_margin, size*0.25, body_margin + body_width, size*0.25 + body_height],
    radius=size*0.08,
    fill='#7e22ce',
    outline='#c084fc',
    width=size*0.02
)

# Triangle in center
triangle_size = size * 0.3
center_x = size / 2
center_y = size * 0.55
points = [
    (center_x, center_y - triangle_size/2),
    (center_x - triangle_size/2, center_y + triangle_size/2),
    (center_x + triangle_size/2, center_y + triangle_size/2)
]
draw.polygon(points, fill='white', outline='white')

# Inner triangle
inner_size = triangle_size * 0.6
inner_points = [
    (center_x, center_y - inner_size/3),
    (center_x - inner_size/2, center_y + inner_size/3),
    (center_x + inner_size/2, center_y + inner_size/3)
]
draw.polygon(inner_points, fill='#ec4899', outline='#ec4899')

img.save('icon-1024.png', 'PNG')
print(f"Created icon-1024.png")
EOF
        fi
        
        # Resize to other sizes
        if [ -f "icon-1024.png" ]; then
            sips -z $size $size icon-1024.png --out $filename 2>/dev/null
            if [ $? -eq 0 ]; then
                echo "✅ Created $filename ($size x $size)"
            else
                echo "⚠️  Could not create $filename"
            fi
        fi
    else
        echo "⚠️  sips not available, trying Python..."
        python3 << EOF
from PIL import Image
import os

if os.path.exists('icon-1024.png'):
    img = Image.open('icon-1024.png')
    resized = img.resize(($size, $size), Image.Resampling.LANCZOS)
    resized.save('$filename', 'PNG')
    print(f"✅ Created $filename")
else:
    print("⚠️  Base icon not found")
EOF
    fi
}

# Create all required iOS icon sizes
echo "📱 iOS Icons:"
create_icon 1024 "AppStore-1024.png"
create_icon 180 "iPhone-180.png"
create_icon 120 "iPhone-120.png"
create_icon 167 "iPad-167.png"
create_icon 152 "iPad-152.png"

echo ""
echo "🤖 Android Icons:"
create_icon 512 "Android-512.png"
create_icon 192 "Android-192.png"
create_icon 144 "Android-144.png"
create_icon 96 "Android-96.png"
create_icon 72 "Android-72.png"
create_icon 48 "Android-48.png"

echo ""
echo "✅ Icons generated in: ~/artistcase/app-icons"
echo ""
echo "📋 Next steps:"
echo "1. Review the icons in the app-icons folder"
echo "2. For iOS: Drag icons into Xcode → Assets.xcassets → AppIcon"
echo "3. For Android: Copy to android/app/src/main/res/mipmap-* folders"
echo ""
