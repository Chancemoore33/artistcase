#!/usr/bin/env python3
"""
Generate App Icons for Artistcase
Creates all required icon sizes from a base design
"""

from PIL import Image, ImageDraw
import os

def create_artistcase_icon(size):
    """Create Artistcase logo icon at specified size"""
    # Create image with purple gradient background
    img = Image.new('RGB', (size, size), color='#9333ea')
    draw = ImageDraw.Draw(img)
    
    # Draw briefcase body
    body_margin = int(size * 0.15)
    body_width = int(size * 0.7)
    body_height = int(size * 0.6)
    body_top = int(size * 0.25)
    
    # Outer briefcase (gradient effect - using darker purple)
    draw.rounded_rectangle(
        [body_margin, body_top, body_margin + body_width, body_top + body_height],
        radius=int(size * 0.08),
        fill='#7e22ce',
        outline='#c084fc',
        width=max(1, int(size * 0.02))
    )
    
    # Inner layer for depth
    inner_margin = int(size * 0.18)
    inner_width = int(size * 0.64)
    inner_height = int(size * 0.54)
    inner_top = int(size * 0.28)
    draw.rounded_rectangle(
        [inner_margin, inner_top, inner_margin + inner_width, inner_top + inner_height],
        radius=int(size * 0.06),
        fill='#9333ea',
        outline=None
    )
    
    # Handle
    handle_y = int(size * 0.22)
    handle_x1 = int(size * 0.3)
    handle_x2 = int(size * 0.7)
    handle_width = max(1, int(size * 0.06))
    draw.ellipse(
        [handle_x1, handle_y, handle_x2, handle_y + handle_width],
        fill='#c084fc',
        outline='#f0abfc',
        width=max(1, int(size * 0.01))
    )
    
    # White triangle in center
    center_x = size // 2
    center_y = int(size * 0.55)
    triangle_size = int(size * 0.3)
    
    triangle_points = [
        (center_x, center_y - triangle_size // 2),
        (center_x - triangle_size // 2, center_y + triangle_size // 2),
        (center_x + triangle_size // 2, center_y + triangle_size // 2)
    ]
    draw.polygon(triangle_points, fill='white', outline='white')
    
    # Inner pink triangle
    inner_triangle_size = int(triangle_size * 0.6)
    inner_triangle_points = [
        (center_x, center_y - inner_triangle_size // 3),
        (center_x - inner_triangle_size // 2, center_y + inner_triangle_size // 3),
        (center_x + inner_triangle_size // 2, center_y + inner_triangle_size // 3)
    ]
    draw.polygon(inner_triangle_points, fill='#ec4899', outline='#f472b6')
    
    return img

def main():
    # Create output directory
    output_dir = os.path.expanduser('~/artistcase/app-icons')
    os.makedirs(output_dir, exist_ok=True)
    os.chdir(output_dir)
    
    print("🎨 Generating Artistcase App Icons...")
    print("")
    
    # Icon sizes needed
    ios_sizes = [
        (1024, "AppStore-1024.png", "App Store (Required)"),
        (180, "iPhone-180.png", "iPhone 6 Plus and later"),
        (120, "iPhone-120.png", "iPhone 6 and earlier"),
        (167, "iPad-167.png", "iPad Pro"),
        (152, "iPad-152.png", "iPad"),
    ]
    
    android_sizes = [
        (512, "Android-512.png", "Google Play"),
        (192, "Android-192.png", "xxxhdpi"),
        (144, "Android-144.png", "xxhdpi"),
        (96, "Android-96.png", "xhdpi"),
        (72, "Android-72.png", "hdpi"),
        (48, "Android-48.png", "mdpi"),
    ]
    
    # Generate iOS icons
    print("📱 iOS Icons:")
    for size, filename, description in ios_sizes:
        icon = create_artistcase_icon(size)
        icon.save(filename, 'PNG')
        print(f"  ✅ {filename} ({size}x{size}) - {description}")
    
    print("")
    print("🤖 Android Icons:")
    for size, filename, description in android_sizes:
        icon = create_artistcase_icon(size)
        icon.save(filename, 'PNG')
        print(f"  ✅ {filename} ({size}x{size}) - {description}")
    
    print("")
    print("✅ All icons generated in: ~/artistcase/app-icons")
    print("")
    print("📋 Next Steps:")
    print("1. Review icons: open ~/artistcase/app-icons")
    print("2. iOS: Drag icons into Xcode → Assets.xcassets → AppIcon")
    print("3. Android: Copy to android/app/src/main/res/mipmap-* folders")

if __name__ == "__main__":
    main()
