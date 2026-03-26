# Quick Fix for Xcode Errors - 2 Steps

## 🔧 Fix 1: Install CocoaPods Dependencies

### Option A: In Xcode (Easiest - Try This First!)

1. **In Xcode**, go to menu: **File → Packages → Resolve Package Versions**
2. **Wait** 2-5 minutes for it to install
3. **You'll see progress** at the bottom of Xcode

### Option B: Terminal (If Option A doesn't work)

Open Terminal and run:
```bash
cd ~/artistcase/ios/App
pod install
```

If you get "command not found", install CocoaPods first:
```bash
sudo gem install cocoapods
```

Then run `pod install` again.

---

## 🔧 Fix 2: Select Your Signing Team

1. **In Xcode**, click **"App"** in left sidebar
2. **Select "App"** under TARGETS
3. **Click "Signing & Capabilities" tab**
4. **Check "Automatically manage signing"**
5. **Click "Team" dropdown**
6. **Select your Apple Developer account**
   - If it's not there, add it first:
     - Xcode → Settings → Accounts → + → Apple ID

---

## ✅ After Both Fixes:

1. **Product → Clean Build Folder** (Shift + Cmd + K)
2. **Try building again** (Cmd + B)
3. **Should work!** ✅

---

## 🚀 Then You Can:

- **Run in simulator**: Select simulator → Click Play (▶️)
- **Archive for upload**: Select "Any iOS Device" → Product → Archive
