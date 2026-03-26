# Run App & Upload to App Store - Quick Guide

## 🚀 Step-by-Step in Xcode

### Part 1: Test the App (Run in Simulator)

1. **Open Xcode** (should be open already)
2. **Top toolbar**: Click device dropdown (next to play button)
3. **Select any iPhone simulator** (e.g., "iPhone 12 Pro Max" or "iPhone 14 Pro")
4. **Click Play button (▶️)** or press `Cmd + R`
5. **Wait for build** (2-5 minutes first time)
6. **Simulator opens** and app launches
7. **Test the app** - make sure everything works!

---

### Part 2: Archive for App Store

1. **Change device**: Top toolbar → Select **"Any iOS Device"** (NOT simulator)
2. **Menu bar**: `Product → Archive`
3. **Wait** (2-5 minutes)
4. **Organizer window opens** automatically

---

### Part 3: Upload to App Store

1. **In Organizer**, select your archive
2. **Click "Distribute App"** (blue button)
3. **Select "App Store Connect"**
4. **Click "Next"**
5. **Select "Upload"**
6. **Click "Next"** through all steps
7. **Click "Upload"**
8. **Done!** ✅

---

## ⚠️ If You See Errors

### "No signing certificate"
- Go to: Signing & Capabilities
- Check "Automatically manage signing"
- Select your Team

### "Build failed"
- Run in terminal:
  ```bash
  cd ~/artistcase
  npm run build
  npx cap sync ios
  ```
- Then try archiving again in Xcode

### "Missing icons"
- You can archive without icons
- But App Store will require them before approval
- Add icons later if needed

---

## ✅ Quick Checklist

- [ ] App runs in simulator
- [ ] Signing configured
- [ ] "Any iOS Device" selected
- [ ] Archive created
- [ ] Uploaded to App Store Connect

**You're ready!** 🎉
