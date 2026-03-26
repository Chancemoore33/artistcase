# Complete App Store Upload Guide - Xcode

## 🎯 Step-by-Step: Upload to App Store from Xcode

Follow these steps **exactly** in Xcode:

---

## Part 1: Prepare in Xcode

### Step 1: Configure Signing (If Not Done)
1. **Select "App" project** (left sidebar, blue icon)
2. **Select "App" target** (under TARGETS)
3. **"Signing & Capabilities" tab**
4. ✅ Check "Automatically manage signing"
5. **Select your Team** (Apple Developer account)
6. **Bundle ID**: `com.artistcase.app` (or unique variant)

### Step 2: Set Build Version
1. **"General" tab**
2. **"Identity" section**
3. **Version**: `1.0.0`
4. **Build**: `1` (increment for each upload)

### Step 3: Select Device for Archive
1. **Top toolbar**, device dropdown
2. **Select "Any iOS Device"** or **"Generic iOS Device"**
   - ⚠️ **NOT a simulator** - must be a real device or "Any iOS Device"

---

## Part 2: Create Archive

### Step 4: Archive the App
1. **Menu bar**: `Product → Archive`
2. **Wait** (2-5 minutes for first build)
3. **Organizer window opens** automatically when done
4. **You should see** your archive listed

**✅ Success**: You'll see "Archive succeeded" and the Organizer window

---

## Part 3: Upload to App Store Connect

### Step 5: Distribute App
1. **In Organizer window**, select your archive
2. **Click "Distribute App"** button (right side)
3. **Select "App Store Connect"**
4. **Click "Next"**

### Step 6: Distribution Options
1. **Select "Upload"** (not "Export")
2. **Click "Next"**

### Step 7: Distribution Options (Advanced)
1. **Leave defaults** (usually fine)
2. **Click "Next"**

### Step 8: App Thinning
1. **Select "All compatible device variants"**
2. **Click "Next"**

### Step 9: Review & Upload
1. **Review the summary**
2. **Click "Upload"**
3. **Wait** (5-15 minutes depending on size)
4. **You'll see progress** and "Upload succeeded"

**✅ Success**: Your app is now uploaded to App Store Connect!

---

## Part 4: App Store Connect Setup

### Step 10: Go to App Store Connect
1. **Open browser**: https://appstoreconnect.apple.com
2. **Sign in** with your Apple Developer account

### Step 11: Create App (If First Time)
1. **Click "+" button** (top left)
2. **Select "New App"**
3. **Fill in**:
   - **Platform**: iOS
   - **Name**: Artistcase
   - **Primary Language**: English
   - **Bundle ID**: `com.artistcase.app` (select from dropdown)
   - **SKU**: `artistcase-001` (unique identifier)
4. **Click "Create"**

### Step 12: App Information
1. **Go to "App Information"** (left sidebar)
2. **Category**: 
   - **Primary**: Social Networking
   - **Secondary**: (optional) Photo & Video
3. **Age Rating**: Click "Edit" → Complete questionnaire → **13+**
4. **Privacy Policy URL**: `https://yourdomain.com/privacy`
   - (You have this page! Use your actual domain)

### Step 13: Pricing & Availability
1. **Go to "Pricing and Availability"**
2. **Price**: Free (or set price)
3. **Availability**: All countries (or select specific)

### Step 14: App Store Listing
1. **Go to "1.0 Prepare for Submission"** (left sidebar)
2. **Fill in**:
   - **App Name**: Artistcase
   - **Subtitle**: Create, Share, Connect
   - **Description**: (Write compelling description - see template below)
   - **Keywords**: social, art, video, music, creative, artist, share
   - **Support URL**: `https://yourdomain.com/support`
   - **Marketing URL**: (optional)
   - **Promotional Text**: (optional, can change without new version)

### Step 15: Screenshots (REQUIRED)
1. **Scroll to "Screenshots"**
2. **You need screenshots** for:
   - iPhone 6.7" Display (1290 x 2796 pixels) - REQUIRED
   - iPhone 6.5" Display (1242 x 2688 pixels)
   - iPhone 5.5" Display (1242 x 2208 pixels)
   - iPad Pro 12.9" (2048 x 2732 pixels) - if supporting iPad

**How to get screenshots**:
- Run app in simulator
- Take screenshots (Cmd + S in simulator)
- Or use real device

### Step 16: App Icon
1. **Scroll to "App Icon"**
2. **Upload 1024x1024 PNG** (no transparency)
3. **This is REQUIRED**

### Step 17: Version Information
1. **Version**: 1.0.0
2. **Copyright**: © 2025 Your Company Name
3. **What's New in This Version**: 
   ```
   Initial release of Artistcase!
   
   - Share your creative videos with music and filters
   - Create stories with tags and mentions
   - Build your playlist of favorite songs
   - Connect with other artists
   - Direct messaging with colorful chat
   ```

### Step 18: Build Selection
1. **Scroll to "Build"**
2. **Click "+"** next to Build
3. **Select your uploaded build** (should appear after upload completes)
4. **Wait** - builds can take 30-60 minutes to process

### Step 19: Export Compliance
1. **Answer questions**:
   - Uses encryption? Usually "No" unless you have specific encryption
   - Export compliance info: Usually "No" for social apps

### Step 20: Submit for Review
1. **Review everything** (scroll through all sections)
2. **Click "Submit for Review"** (top right)
3. **Confirm submission**
4. **Wait for review** (1-7 days typically)

---

## 📝 App Description Template

```
Artistcase - Create, Share, Connect

The ultimate social platform for artists and creators! Share your creative work with the world through videos, stories, and music.

✨ Features:
• Upload videos with filters and music
• Create stories with tags and mentions
• Build your personal music playlist
• Direct messaging with colorful chat
• Discover amazing artists and content
• Profile with your uploads and liked reels

🎨 Express Yourself:
Add music, apply filters, and share your creativity with a community that appreciates art.

🎵 Music & Playlists:
Save your favorite songs to your playlist and use them in your posts. Discover new music from other artists.

📱 Stories:
Share moments with Snapchat-style stories. Add tags, mentions, and music to make them stand out.

💬 Connect:
Chat with other artists using our colorful, Twitch-style messaging. Every word is vibrant and eye-catching.

Join Artistcase today and start sharing your creativity!
```

---

## ⚠️ Common Issues & Fixes

### "No builds available"
- **Wait 30-60 minutes** after upload for processing
- **Check App Store Connect** → TestFlight → Builds

### "Missing compliance information"
- **Answer export compliance** questions in App Store Connect

### "Missing screenshots"
- **Take screenshots** from simulator or device
- **Minimum**: Need at least iPhone 6.7" screenshots

### "Invalid bundle identifier"
- **Make sure Bundle ID** matches in Xcode and App Store Connect

### Build errors in Xcode
- **Clean build**: Product → Clean Build Folder
- **Run**: `npx cap sync ios` in terminal
- **Rebuild**: Product → Archive again

---

## ✅ Pre-Submission Checklist

- [ ] App builds successfully in Xcode
- [ ] Archive created successfully
- [ ] Uploaded to App Store Connect
- [ ] App created in App Store Connect
- [ ] App icon uploaded (1024x1024)
- [ ] Screenshots added (at least iPhone 6.7")
- [ ] Description written
- [ ] Keywords added
- [ ] Privacy Policy URL added
- [ ] Age rating completed
- [ ] Build selected in version info
- [ ] Export compliance answered
- [ ] Ready to submit!

---

## 🚀 Quick Commands Reference

```bash
# After making code changes:
cd ~/artistcase
npm run build
npx cap sync ios

# Then in Xcode: Product → Archive
```

---

## 📞 Need Help?

- **Xcode Issues**: Check Xcode → Window → Organizer for archive status
- **App Store Connect**: https://appstoreconnect.apple.com
- **Apple Support**: https://developer.apple.com/support

Good luck! 🎉
