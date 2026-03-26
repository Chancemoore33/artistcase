# Fix Build Errors - Do This Now

## 🔧 Error 1: Install CocoaPods Dependencies

### Step 1: Install CocoaPods (Terminal)

Open Terminal and run:

```bash
sudo gem install cocoapods
```

Enter your password when prompted. Wait 2-5 minutes.

### Step 2: Install Dependencies

Still in Terminal:

```bash
cd ~/artistcase/ios/App
pod install
```

Wait 2-5 minutes for it to finish.

### Step 3: Reopen Xcode

**IMPORTANT:**
1. **Close Xcode completely** (Cmd + Q)
2. **Reopen Xcode**
3. **Open the workspace**: `~/artistcase/ios/App/App.xcworkspace`
   - **NOT** `.xcodeproj` - must be `.xcworkspace`!

---

## 🔧 Error 2: Configure Signing

### In Xcode:

1. **Click "App"** in left sidebar (blue icon)
2. **Select "App"** under TARGETS (middle column)
3. **Click "Signing & Capabilities" tab**
4. **Check "Automatically manage signing"**
5. **Click "Team" dropdown**
6. **Select your Apple Developer account**
   - If you don't see it:
     - Xcode → Settings → Accounts
     - Click "+" → Apple ID → Sign in
     - Then come back and select it

---

## ✅ After Both Fixes

1. **Product → Clean Build Folder** (Shift + Cmd + K)
2. **Wait** for clean to finish
3. **Try building**: Cmd + B
4. **Should work!** ✅

---

## 🚀 Quick Commands (Copy & Paste)

```bash
# Install CocoaPods
sudo gem install cocoapods

# Install dependencies
cd ~/artistcase/ios/App
pod install
```

Then close and reopen Xcode, configure signing, and build!

---

## ⚠️ Important

- **Always open `.xcworkspace`**, NOT `.xcodeproj`
- **Close Xcode** after pod install, then reopen
- **Select your Team** in Signing & Capabilities

**That's it!** 🚀
