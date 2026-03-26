# Debug App in Xcode - Step by Step

## 🔧 Step 1: Fix Build Errors First

Before debugging, we need to fix the build errors.

### Fix 1: Install CocoaPods Dependencies

**Open Terminal** and run:

```bash
sudo gem install cocoapods
```

Enter your password. Then:

```bash
cd ~/artistcase/ios/App
pod install
```

Wait 2-5 minutes for it to finish.

**IMPORTANT**: After `pod install`:
- **Close Xcode completely** (Cmd + Q)
- **Reopen Xcode**
- **Open**: `~/artistcase/ios/App/App.xcworkspace` (NOT .xcodeproj)

### Fix 2: Configure Signing

**In Xcode:**

1. Click **"App"** in left sidebar (blue icon)
2. Select **"App"** under TARGETS
3. Click **"Signing & Capabilities"** tab
4. Check **"Automatically manage signing"**
5. Select your **Team** from dropdown
   - If not there: Xcode → Settings → Accounts → Add Apple ID

---

## 🐛 Step 2: Debug in Xcode

### Option A: Run in iOS Simulator (Easiest)

1. **In Xcode**, look at the **top toolbar**
2. **Click device selector** (shows "App" or device name)
3. **Select an iPhone simulator**:
   - iPhone 15 Pro
   - iPhone 14
   - iPhone 13
   - etc.
4. **Click Play button (▶️)** or press `Cmd + R`
5. **Simulator opens** and app launches
6. **Debug console** appears at bottom of Xcode

### Option B: Run on Your iPhone

1. **Connect iPhone** via USB
2. **Trust computer** if prompted on iPhone
3. **In Xcode**, select your **iPhone** from device dropdown
4. **Click Play (▶️)** or press `Cmd + R`
5. **App installs and runs** on your iPhone

---

## 🔍 Step 3: Use Debug Features

### Set Breakpoints

1. **Click in the gutter** (left of line numbers) to set breakpoint
2. **Red dot** appears
3. **App pauses** when it hits that line
4. **Inspect variables** in debug panel

### View Console Logs

- **Bottom panel** shows console output
- **Filter logs** using search box
- **See errors** in red

### Inspect Variables

- **Hover over variables** in code
- **View in Variables panel** (left side of debug area)
- **Use Quick Look** (eye icon) to see object details

### Step Through Code

- **F6** or **Step Over** - Execute current line
- **F7** or **Step Into** - Go into function
- **F8** or **Step Out** - Exit current function
- **Continue** - Resume execution

---

## 🛠️ Step 4: Common Debug Actions

### Clean Build

If you see weird errors:
- **Product → Clean Build Folder** (Shift + Cmd + K)
- **Then build again**

### View Network Requests

- **Open Safari**
- **Develop → [Your Simulator] → [Your App]**
- **See network tab** for API calls

### View Console

- **Bottom panel** in Xcode shows logs
- **Filter** by typing in search box
- **Clear** with Cmd + K

### Stop Debugging

- **Click Stop button** (square icon) or `Cmd + .`
- **Or close simulator**

---

## ⚠️ Troubleshooting

### "Build Failed"
- Make sure CocoaPods installed (`pod install` completed)
- Make sure you opened `.xcworkspace`, not `.xcodeproj`
- Check signing is configured

### "No signing certificate"
- Signing & Capabilities → Select your Team
- Make sure Apple Developer account is added

### "Simulator won't start"
- Xcode → Settings → Platforms
- Download iOS Simulator if needed

### "App crashes on launch"
- Check console logs for error messages
- Look for red error text in debug area
- Check if all dependencies are installed

---

## ✅ Quick Checklist

- [ ] CocoaPods installed (`pod install` completed)
- [ ] Xcode closed and reopened
- [ ] Opened `App.xcworkspace` (not .xcodeproj)
- [ ] Signing configured (Team selected)
- [ ] Selected simulator or device
- [ ] Clicked Play (▶️)
- [ ] App running!

---

## 🚀 After Debugging

Once you've tested and fixed issues:

1. **Product → Archive** (for App Store upload)
2. **Distribute App** → App Store Connect
3. **Upload** your app

**Happy debugging!** 🐛✨
