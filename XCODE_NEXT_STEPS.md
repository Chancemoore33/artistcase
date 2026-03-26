# What to Do Next in Xcode - Step by Step

## 🎯 Your Goal: Configure the app so it can build and run

Follow these steps in order:

---

## Step 1: Open the Project (If Not Already Open)

1. **In Finder**, navigate to: `~/artistcase/ios/App/`
2. **Double-click** `App.xcworkspace` (the blue icon, NOT the .xcodeproj)
3. **Wait for Xcode to open** (may take 30-60 seconds)

---

## Step 2: Select Your Project (Left Sidebar)

1. **Look at the left sidebar** (Project Navigator)
2. **Click on the top item** - it should say "App" (blue icon)
3. **You should see** "TARGETS" section with "App" underneath

---

## Step 3: Configure Signing (CRITICAL - Do This First!)

1. **Make sure "App" is selected** under TARGETS (not PROJECTS)
2. **Click on the "Signing & Capabilities" tab** (at the top)
3. **Check the box** that says "Automatically manage signing"
4. **Click the dropdown** under "Team"
5. **Select your Apple Developer account** (or "Add an Account..." if you need to sign in)
6. **Bundle Identifier** should be: `com.artistcase.app`
   - If it says it's already taken, change it to something unique like: `com.artistcase.app.yourname`

**✅ You should see**: "Signing certificate: Apple Development" (green checkmark)

---

## Step 4: Set Deployment Target

1. **Still in the "App" target**, click the **"General" tab**
2. **Find "Deployment Info"** section
3. **Set "iOS" to 13.0** (or higher)
4. **Set "Devices" to "iPhone"** (or "Universal" if you want iPad too)

---

## Step 5: Add App Icons (REQUIRED for App Store)

### Option A: Quick Test (Use Placeholder)
1. **In left sidebar**, expand: `App` → `Assets.xcassets`
2. **Click on "AppIcon"**
3. **You'll see empty slots** for different icon sizes
4. **For now**, you can skip this and test the app first
5. **But you MUST add icons before submitting to App Store**

### Option B: Add Real Icons (Before Publishing)
1. **Create a 1024x1024 PNG** of your Artistcase logo
2. **In Xcode**, go to `AppIcon`
3. **Drag your 1024x1024 image** into the "App Store" slot (1024pt)
4. **Xcode will auto-generate** other sizes, or you can add them manually

---

## Step 6: Test the App (Build & Run)

1. **Look at the top toolbar** in Xcode
2. **Click the device dropdown** (next to the play button)
3. **Select "iPhone 15"** or any iPhone simulator
4. **Click the Play button (▶️)** or press `Cmd + R`
5. **Wait for build** (first time takes 2-5 minutes)
6. **Simulator will open** and your app should launch!

**✅ Success**: You should see your Artistcase app running in the simulator!

---

## Step 7: Fix Any Build Errors

If you see errors:

### "No such module 'Capacitor'"
- **Run in terminal**:
  ```bash
  cd ~/artistcase
  npx cap sync ios
  ```
- **Then try building again**

### "Signing certificate not found"
- **Go back to Step 3** and make sure you selected your Team
- **Make sure** "Automatically manage signing" is checked

### Other errors
- **Read the error message** - it usually tells you what's wrong
- **Common fix**: Run `npx cap sync ios` and rebuild

---

## Step 8: Build for App Store (When Ready)

1. **Select "Any iOS Device"** from device dropdown (top toolbar)
2. **Product → Archive**
3. **Wait for archive** (takes 2-5 minutes)
4. **Window will show** "Organizer" with your archive
5. **Click "Distribute App"**
6. **Select "App Store Connect"**
7. **Follow the wizard** to upload

---

## 🎨 Quick Tips

- **Save often**: `Cmd + S`
- **Clean build**: `Product → Clean Build Folder` (if having issues)
- **View console**: Bottom panel shows build progress and errors
- **Stop build**: `Cmd + .` (period)

---

## 📝 After Making Changes to Your Web App

Whenever you update your React/Next.js code:

1. **In terminal**:
   ```bash
   cd ~/artistcase
   npm run build
   npx cap sync ios
   ```

2. **Back in Xcode**: Just build again (▶️)

---

## ❓ Common Questions

**Q: Where do I see my code?**
- Your React code is in `~/artistcase/app/` and `~/artistcase/components/`
- The iOS project just wraps it - you edit the web code, then sync

**Q: How do I add features?**
- Edit your React/Next.js code
- Run `npm run build && npx cap sync ios`
- Build in Xcode again

**Q: The app won't build!**
- Check the error message in Xcode (red text at bottom)
- Most common: Run `npx cap sync ios` and try again

---

## ✅ Checklist

- [ ] Project opened in Xcode
- [ ] Signing configured (Team selected)
- [ ] Deployment target set to iOS 13.0+
- [ ] App builds successfully (no errors)
- [ ] App runs in simulator
- [ ] App icons added (before App Store submission)

**You're ready to test!** 🚀
