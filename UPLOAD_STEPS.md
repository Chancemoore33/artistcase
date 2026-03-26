# Upload App to App Store - Step by Step

## ✅ I've Prepared Everything!

The app is built and ready. Now follow these steps in Xcode:

---

## 🚀 Upload Steps (5 minutes)

### Step 1: Fix Build Errors First

**If you haven't already:**

1. **Install CocoaPods** (Terminal):
   ```bash
   sudo gem install cocoapods
   cd ~/artistcase/ios/App
   pod install
   ```

2. **In Xcode - Configure Signing**:
   - Click "App" in left sidebar
   - Select "App" under TARGETS
   - Signing & Capabilities tab
   - Check "Automatically manage signing"
   - Select your Team

3. **Clean Build**:
   - Product → Clean Build Folder (Shift + Cmd + K)

---

### Step 2: Archive the App

1. **In Xcode**, at the top toolbar:
   - **Click device selector** (shows "App" or simulator name)
   - **Select "Any iOS Device"** (NOT a simulator)

2. **Menu bar**: **Product → Archive**
   - Wait 2-5 minutes for build to complete
   - Xcode Organizer window will open automatically

---

### Step 3: Upload to App Store Connect

1. **In Organizer window** (should open automatically):
   - You'll see your archive listed
   - **Click "Distribute App"** button (right side)

2. **Distribution Method**:
   - Select **"App Store Connect"**
   - Click **"Next"**

3. **Distribution Options**:
   - Select **"Upload"**
   - Click **"Next"**

4. **App Thinning**:
   - Leave default: **"All compatible device variants"**
   - Click **"Next"**

5. **Distribution Summary**:
   - Review the summary
   - Click **"Upload"**

6. **Signing**:
   - If prompted, select **"Automatically manage signing"**
   - Click **"Next"**

7. **Upload Progress**:
   - Wait 5-10 minutes for upload to complete
   - You'll see progress bar
   - When done: ✅ "Upload Successful"

---

## ✅ Success!

Your app is now uploaded to App Store Connect!

---

## 📱 Next: Complete App Store Listing

After upload, go to:
- **App Store Connect** (https://appstoreconnect.apple.com)
- **My Apps** → **Artistcase**
- Complete:
  - App description
  - Screenshots
  - App icon
  - Privacy policy URL
  - Age rating
  - etc.

Then submit for review!

---

## ⚠️ Troubleshooting

### "No accounts available"
- Xcode → Settings → Accounts → Add your Apple ID

### "No signing certificate"
- Signing & Capabilities → Select your Team

### "Archive failed"
- Make sure you selected "Any iOS Device" (not simulator)
- Product → Clean Build Folder first

### "Upload failed"
- Check your internet connection
- Make sure you're signed into App Store Connect
- Try again

---

## 🎯 Quick Checklist

- [ ] CocoaPods installed (`pod install` completed)
- [ ] Signing configured (Team selected)
- [ ] Build succeeds (Cmd + B works)
- [ ] Selected "Any iOS Device"
- [ ] Product → Archive
- [ ] Distribute App → App Store Connect
- [ ] Upload completed

**You're almost there!** 🚀
