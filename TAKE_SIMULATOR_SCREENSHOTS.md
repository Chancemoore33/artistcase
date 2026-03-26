# Take Screenshots in iOS Simulator - Step by Step

## 🎯 Quick Guide

### Step 1: Open Xcode and Run App

1. **Open Xcode**
2. **Open**: `~/artistcase/ios/App/App.xcworkspace`
3. **Select iPhone 12 Pro Max** (or largest available) from device dropdown (top toolbar)
4. **Click Play button (▶️)** or press `Cmd + R`
5. **Wait for app to launch** in simulator

---

### Step 2: Navigate to Each Screen

**Take screenshots of these screens:**

1. **Home Feed** - Main video feed with stories
2. **Upload Page** - Upload interface
3. **Profile Page** - User profile
4. **Messages** - Direct messaging
5. **Playlist** - Music playlist
6. **Stories** - Stories creation/viewing

---

### Step 3: Take Screenshots

**For each screen:**

1. **Navigate to the screen** in your app
2. **Press `Cmd + S`** in the simulator
   - Or: **File → Save Screen** in simulator menu
3. **Screenshot automatically saves** to Desktop
4. **File name**: `Simulator Screen Shot - iPhone 12 Pro Max - [date].png`

---

### Step 4: Find Your Screenshots

**Screenshots save to:**
- **Location**: `~/Desktop/`
- **File naming**: `Simulator Screen Shot - [Device] - [Date].png`

**To view:**
- Open Finder
- Go to Desktop
- Look for files starting with "Simulator Screen Shot"

---

## 📐 Screenshot Sizes

### iPhone 12 Pro Max (What you're using)
- **Actual size**: 1284 x 2778 pixels
- **For App Store 6.7"**: Need 1290 x 2796 pixels
- **Solution**: May need to resize slightly, or use as-is

### For Different Device Sizes

**If you need other sizes:**

1. **iPhone 12 Pro** (for 6.5" screenshots):
   - Select iPhone 12 Pro in simulator
   - Take screenshots
   - Size: 1179 x 2556 pixels

2. **iPhone 8 Plus** (for 5.5" screenshots):
   - Select iPhone 8 Plus in simulator
   - Take screenshots
   - Size: 1242 x 2208 pixels ✅ (matches requirement)

---

## 🎯 Recommended Approach

### Option 1: Use iPhone 12 Pro Max (Easiest)

1. **Take all screenshots** in iPhone 12 Pro Max
2. **Resize if needed** to exact App Store requirements:
   - 1290 x 2796 (for 6.7")
   - 1242 x 2688 (for 6.5")
   - 1242 x 2208 (for 5.5")

### Option 2: Use Multiple Simulators

1. **iPhone 12 Pro Max** → Take screenshots → Use for 6.7"
2. **iPhone 12 Pro** → Take screenshots → Resize to 1242 x 2688
3. **iPhone 8 Plus** → Take screenshots → Use for 5.5" (perfect size!)

---

## 📸 Screenshot Checklist

Take at least 3 screenshots for each device size:

- [ ] Home Feed screenshot
- [ ] Upload Page screenshot
- [ ] Profile Page screenshot
- [ ] Messages screenshot
- [ ] Playlist screenshot
- [ ] Stories screenshot

**Minimum**: 3 screenshots per device size
**Recommended**: 5-6 screenshots per device size

---

## 🛠️ Resizing Screenshots (If Needed)

### Using Preview (Mac)

1. **Open screenshot** in Preview
2. **Tools → Adjust Size**
3. **Enter exact dimensions**:
   - Width: 1290 (or 1242)
   - Height: 2796 (or 2688, or 2208)
4. **Save**

### Using Online Tools

1. Go to: https://www.iloveimg.com/resize-image
2. Upload screenshot
3. Set exact dimensions
4. Download

### Using ImageMagick (Terminal)

```bash
convert input.png -resize 1290x2796! output.png
```

---

## ✅ Quick Steps Summary

1. **Xcode** → Select iPhone 12 Pro Max
2. **Run app** (Play ▶️)
3. **Navigate to screen**
4. **Press Cmd + S**
5. **Screenshot saves to Desktop**
6. **Repeat for each screen**
7. **Upload to App Store Connect**

---

## 💡 Tips

- **Take multiple angles** of each screen
- **Show key features** clearly
- **Make sure text is readable**
- **Include your logo** if visible
- **Use real content** (not placeholders)

---

## 🆘 Troubleshooting

### "Screenshot not saving"
- Check Desktop folder permissions
- Try File → Save Screen from menu
- Check if Desktop folder exists

### "Wrong size"
- Use iPhone 8 Plus for perfect 5.5" size
- Resize using Preview or online tools
- App Store accepts slight variations

### "Simulator won't start"
- Restart Xcode
- Check Xcode → Settings → Platforms
- Download missing iOS runtime if needed

---

## 🚀 You're Ready!

Once you have screenshots on Desktop, upload them to App Store Connect!

**Good luck!** 📸
