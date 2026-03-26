# Fix Build Errors - 2 Steps

## 🔧 Error 1: CocoaPods Dependencies Missing

The error shows CocoaPods files are missing. You need to install them.

### Solution: Install CocoaPods

**Open Terminal** (separate window) and run:

```bash
sudo gem install cocoapods
```

Enter your password when prompted. Wait for it to finish (2-5 minutes).

Then:

```bash
cd ~/artistcase/ios/App
pod install
```

Wait for it to finish (2-5 minutes). You'll see lots of output.

**Important**: After `pod install` completes:
- **Close Xcode completely**
- **Reopen Xcode**
- **Open the workspace**: `~/artistcase/ios/App/App.xcworkspace` (NOT .xcodeproj)

---

## 🔧 Error 2: Signing Team Not Selected

The warning shows you need to select your development team.

### Solution: Configure Signing

**In Xcode:**

1. **Click "App"** in left sidebar (blue icon)
2. **Select "App"** under TARGETS (middle column)
3. **Click "Signing & Capabilities" tab** (top of main area)
4. **Check "Automatically manage signing"** (checkbox)
5. **Click "Team" dropdown**
6. **Select your Apple Developer account**
   - If you don't see it:
     - Xcode → Settings → Accounts
     - Click "+" → Apple ID → Sign in
     - Then come back here and select it

---

## ✅ After Both Fixes

1. **Product → Clean Build Folder** (Shift + Cmd + K)
2. **Wait** for clean to finish
3. **Try building**: Cmd + B
4. **Should work!** ✅

---

## 🚀 Quick Checklist

- [ ] Install CocoaPods: `sudo gem install cocoapods`
- [ ] Run pod install: `cd ~/artistcase/ios/App && pod install`
- [ ] Close and reopen Xcode
- [ ] Open App.xcworkspace (not .xcodeproj)
- [ ] Configure signing: Select your Team
- [ ] Clean build folder
- [ ] Build again

---

## ⚠️ Important Notes

1. **Always open `.xcworkspace`**, NOT `.xcodeproj`
   - The workspace includes CocoaPods
   - The project file doesn't

2. **After pod install**, you MUST:
   - Close Xcode
   - Reopen Xcode
   - Open the workspace file

3. **If pod install fails**:
   - Make sure you have internet connection
   - Try again
   - Check for error messages

---

## 🎯 Do This Now

**Step 1**: Open Terminal and run:
```bash
sudo gem install cocoapods
cd ~/artistcase/ios/App
pod install
```

**Step 2**: After it finishes, close Xcode, reopen it, and open `App.xcworkspace`

**Step 3**: Configure signing (select your Team)

**Step 4**: Clean and build

**That's it!** 🚀
