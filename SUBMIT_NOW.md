# 🚀 Submit Artistcase to App Store - Complete Guide

## Quick Start - Run This First

```bash
cd /Users/chancemoore/Artistcase
./submit-to-appstore.sh
```

This will:
- ✅ Build your Next.js app
- ✅ Sync with Capacitor
- ✅ Install CocoaPods
- ✅ Open Xcode ready for submission

---

## 📋 Complete Submission Checklist

### Part 1: Build & Archive (15 minutes)

#### Step 1: Run Preparation Script
```bash
cd /Users/chancemoore/Artistcase
./submit-to-appstore.sh
```

#### Step 2: In Xcode (After Script Opens It)

1. **Select Device**: Top toolbar → Select **"Any iOS Device"** (NOT a simulator)
2. **Clean Build**: `Product → Clean Build Folder` (Shift + Cmd + K)
3. **Archive**: `Product → Archive`
4. **Wait**: 2-5 minutes for build to complete
5. **Organizer Opens**: Automatically shows your archive

#### Step 3: Upload to App Store Connect

1. In **Organizer** window, click **"Distribute App"**
2. Select **"App Store Connect"**
3. Click **"Next"**
4. Select **"Upload"**
5. Click **"Next"** through all options
6. Click **"Upload"**
7. **Wait**: 5-10 minutes for upload

---

### Part 2: App Store Connect Setup (30 minutes)

#### Step 1: Sign In
1. Go to: https://appstoreconnect.apple.com
2. Sign in with your Apple Developer account
3. Enter 2FA code if prompted

#### Step 2: Create App (If First Time)

1. Click **"My Apps"**
2. Click **"+" → "New App"**
3. Fill in:
   - **Platform**: iOS
   - **Name**: Artistcase
   - **Primary Language**: English (U.S.)
   - **Bundle ID**: `com.artistcase.app`
   - **SKU**: artistcase-001
4. Click **"Create"**

#### Step 3: Upload Screenshots

**Required Screenshot Sizes:**
- **iPhone 6.7"**: 1290 x 2796 pixels (at least 3)
- **iPhone 6.5"**: 1242 x 2688 pixels (at least 3)
- **iPhone 5.5"**: 1242 x 2208 pixels (at least 3)

**How to Take Screenshots:**
1. In Xcode, select **iPhone 15 Pro Max** simulator
2. Run app (Play button ▶️)
3. Navigate to each screen:
   - Home feed
   - Upload page
   - Case (Profile) page
   - Messages
   - Playlist
   - Livestream
4. Press **Cmd + S** for each screenshot
5. Screenshots save to Desktop

**Upload:**
1. In App Store Connect, click **"1.0 Prepare for Submission"**
2. Scroll to **"App Screenshots"**
3. Upload screenshots for each device size
4. Drag to reorder (first is primary)

#### Step 4: App Information

**Description:**
```
Artistcase - Your Creative Social Platform

Share your art, connect with creators, and discover amazing content. 
Upload videos with filters and music, create stories, and build your 
creative community.

Features:
• TikTok-style video feed
• Snapchat-style stories
• Live streaming
• Direct messaging with colorful text
• Music playlists
• Lyrics posts
• Case (Profile) customization
```

**Keywords:**
```
social, video, art, creative, tiktok, instagram, stories, music, 
sharing, community, artist, creator, livestream, streaming
```

**Support URL**: 
- Your deployed support page URL
- Example: `https://yourdomain.com/support`
- Or use: `https://artistcase.com/support` (if you have domain)

**Marketing URL** (Optional):
- Your website URL

**Promotional Text** (Optional):
```
Join thousands of creators sharing their art on Artistcase!
```

**What's New:**
```
Initial release of Artistcase!

• TikTok-style video feed
• Snapchat-style stories
• Live streaming
• Direct messaging
• Music playlists
• And much more!
```

#### Step 5: App Icon

1. Scroll to **"App Icon"** section
2. Upload: **1024 x 1024 PNG**
   - Convert from: `public/artistcase-logo.svg`
   - Use online converter or ImageMagick
   - No transparency, no rounded corners

#### Step 6: Privacy Policy

1. **Privacy Policy URL**: Your privacy policy URL
   - Example: `https://yourdomain.com/privacy`
   - Or: `https://artistcase.com/privacy`

2. **App Privacy** tab:
   - Answer questions about data collection
   - For this app, you likely collect:
     - Photos/Media (for uploads)
     - Camera (for video/stories)
     - Location (if you use it)
   - Save answers

#### Step 7: Age Rating

1. Click **"Age Rating"**
2. Answer all questions honestly
3. For a social media app, likely **12+** or **17+**
4. Click **"Save"**

#### Step 8: Select Build

1. **Wait 10-30 minutes** after upload for build to process
2. In **"Build"** section, click **"+"**
3. Select your uploaded build
4. Click **"Done"**

#### Step 9: Review Information

1. Fill in contact information:
   - First Name
   - Last Name
   - Phone Number
   - Email

2. Demo Account (if needed):
   - Since this is a demo app, you may not need this
   - If required, create a test account

3. Notes:
   ```
   This is a social media app for sharing creative content.
   No special setup required - app works out of the box.
   ```

#### Step 10: Version Release

1. Choose: **Automatic** or **Manual** release
2. **Save**

---

### Part 3: Submit for Review (5 minutes)

#### Final Checklist

Before submitting, verify:
- ✅ Screenshots uploaded (all required sizes)
- ✅ Description completed
- ✅ Keywords added
- ✅ Support URL provided
- ✅ App icon uploaded
- ✅ Privacy policy URL added
- ✅ Age rating completed
- ✅ Build selected
- ✅ Review information filled

#### Submit

1. Click **"Submit for Review"** (top right, blue button)
2. Review confirmation dialog
3. Check any final checkboxes
4. Click **"Submit"**
5. Status changes to **"Waiting for Review"**

---

## 🎉 After Submission

### Timeline
- **Initial review**: 24-48 hours typically
- **You'll get email** when status changes
- **Check status** in App Store Connect

### Possible Outcomes

#### ✅ Approved
- App goes live on App Store
- You'll get App Store link
- Share with users!

#### ⚠️ Rejected
- Review team provides feedback
- Fix issues and resubmit
- Common issues:
  - Missing privacy policy
  - App crashes
  - Missing required information

---

## 🆘 Troubleshooting

### "Build failed"
- Make sure CocoaPods installed: `cd ios/App && pod install`
- Clean build folder in Xcode
- Check signing is configured (Team selected)

### "Upload failed"
- Check internet connection
- Make sure signed into App Store Connect
- Try again

### "Build not appearing"
- Wait 10-30 minutes after upload
- Check processing status in App Store Connect
- Make sure bundle ID matches: `com.artistcase.app`

### "Missing required information"
- Check all sections have green checkmarks
- Fill in all required fields

---

## 📱 Quick Reference

**Bundle ID**: `com.artistcase.app`

**App Name**: Artistcase

**Support URL**: Your support page URL

**Privacy Policy URL**: Your privacy policy URL

**App Icon**: 1024 x 1024 PNG

**Screenshots**: 
- iPhone 6.7": 1290 x 2796 (at least 3)
- iPhone 6.5": 1242 x 2688 (at least 3)
- iPhone 5.5": 1242 x 2208 (at least 3)

---

## 🚀 Ready to Go!

1. Run: `./submit-to-appstore.sh`
2. Follow Xcode steps above
3. Complete App Store Connect setup
4. Submit for review
5. Wait for approval!

**Good luck!** 🎉
