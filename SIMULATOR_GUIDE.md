# iOS Simulator Guide - Taking Screenshots

## 📱 Available iPhone Simulators

If iPhone 15 isn't available, use these alternatives:

### For iPhone 6.7" Screenshots (1290 x 2796)
Use any of these:
- **iPhone 14 Pro Max** ✅ (Same size as iPhone 15 Pro Max)
- **iPhone 13 Pro Max** ✅
- **iPhone 12 Pro Max** ✅
- **iPhone 11 Pro Max** ✅

### For iPhone 6.5" Screenshots (1242 x 2688)
Use any of these:
- **iPhone 14 Pro** ✅
- **iPhone 13 Pro** ✅
- **iPhone 12 Pro** ✅
- **iPhone 11 Pro** ✅

### For iPhone 5.5" Screenshots (1242 x 2208)
Use:
- **iPhone 8 Plus** ✅
- **iPhone 7 Plus** ✅

---

## 🎯 How to Select Simulator in Xcode

### Method 1: Device Selector (Top Toolbar)

1. **In Xcode**, look at the **top toolbar**
2. **Click the device selector** (shows current device/simulator name)
3. **A dropdown menu appears** with available simulators
4. **Look under "iOS" section**
5. **Select**:
   - iPhone 14 Pro Max (for 6.7" screenshots)
   - iPhone 14 Pro (for 6.5" screenshots)
   - iPhone 8 Plus (for 5.5" screenshots)

### Method 2: Window Menu

1. **Menu bar**: **Window → Devices and Simulators**
2. **Click "Simulators" tab**
3. **See all available simulators**
4. **Select one** and click "Open"

---

## 📸 Taking Screenshots

### Step-by-Step:

1. **Select Simulator**:
   - iPhone 14 Pro Max (or similar)
   - From device dropdown in Xcode

2. **Run App**:
   - Click **Play button (▶️)** or press `Cmd + R`
   - Wait for app to launch

3. **Navigate to Screen**:
   - Home feed
   - Upload page
   - Profile page
   - Messages
   - etc.

4. **Take Screenshot**:
   - Press **Cmd + S** in simulator
   - Or: **File → Save Screen** in simulator menu

5. **Screenshot Saves**:
   - Automatically saves to **Desktop**
   - Named: `Simulator Screen Shot - [Device] - [Date].png`

---

## 🔧 If Simulators Are Missing

### Download iOS Simulator Runtime

1. **Xcode → Settings** (or Preferences)
2. **Click "Platforms" tab** (or "Components")
3. **Find iOS versions** you need
4. **Click download button** (⬇️) next to iOS version
5. **Wait for download** (may take 10-30 minutes)
6. **Simulators will appear** after download

### Or Use Available Simulators

**Check what you have:**
- Open Xcode
- Device selector dropdown
- See what iPhone models are listed
- Use the largest one available

---

## 📐 Screenshot Size Reference

### iPhone 14 Pro Max = iPhone 15 Pro Max
- **Size**: 1290 x 2796 pixels
- **Use for**: iPhone 6.7" Display in App Store Connect

### iPhone 14 Pro = iPhone 15 Pro
- **Size**: 1179 x 2556 pixels (but App Store wants 1242 x 2688)
- **Note**: You may need to resize or use iPhone 14 Pro Max

### iPhone 8 Plus
- **Size**: 1242 x 2208 pixels
- **Use for**: iPhone 5.5" Display in App Store Connect

---

## ✅ Quick Checklist

- [ ] Open Xcode
- [ ] Select iPhone 14 Pro Max (or largest available)
- [ ] Run app (Play button)
- [ ] Navigate to each screen
- [ ] Press Cmd + S for each screenshot
- [ ] Screenshots save to Desktop
- [ ] Upload to App Store Connect

---

## 🆘 Troubleshooting

### "No simulators available"
- Xcode → Settings → Platforms
- Download iOS runtime
- Or use physical device

### "Simulator won't start"
- Restart Xcode
- Xcode → Settings → Platforms
- Download missing components

### "Wrong screenshot size"
- Use iPhone 14 Pro Max for largest screenshots
- Resize images if needed using image editor

---

## 💡 Pro Tip

**You can use ANY iPhone model** - just make sure:
1. Screenshots are high quality
2. Show your app features clearly
3. You can resize them to exact dimensions later if needed

**The most important thing is showing your app's features!** 🚀
