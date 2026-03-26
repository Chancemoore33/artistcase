# Copy & Paste These Commands

## 🔧 Fix Build Errors - Run These in Terminal

### Step 1: Install CocoaPods

Copy and paste this into Terminal:

```bash
sudo gem install cocoapods
```

Enter your password when prompted. Wait 2-5 minutes.

### Step 2: Install Dependencies

Copy and paste this into Terminal:

```bash
cd ~/artistcase/ios/App
pod install
```

Wait 2-5 minutes for it to finish.

### Step 3: Reopen Xcode

1. **Close Xcode completely** (Cmd + Q)
2. **Reopen Xcode**
3. **Open**: `~/artistcase/ios/App/App.xcworkspace`
   - **Important**: Must be `.xcworkspace`, NOT `.xcodeproj`!

### Step 4: Configure Signing in Xcode

1. Click **"App"** in left sidebar
2. Select **"App"** under TARGETS
3. Click **"Signing & Capabilities"** tab
4. Check **"Automatically manage signing"**
5. Click **"Team"** dropdown
6. Select your Apple Developer account

### Step 5: Clean and Build

1. **Product → Clean Build Folder** (Shift + Cmd + K)
2. **Build**: Cmd + B
3. **Should work!** ✅

---

## ✅ That's It!

After these steps, both errors will be fixed and you can build the app!
