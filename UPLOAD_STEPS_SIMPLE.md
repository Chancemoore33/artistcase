# 🚀 Upload to App Store - Simple Steps

## Quick Upload (Run This)

```bash
cd /Users/chancemoore/Artistcase
./upload-to-appstore.sh
```

This script will:
1. ✅ Build your Next.js app
2. ✅ Sync with Capacitor
3. ✅ Install CocoaPods
4. ✅ Open Xcode ready for upload

---

## 📋 After Script Runs - In Xcode

### Step 1: Select Device (IMPORTANT!)
- Top toolbar → Select **"Any iOS Device"** 
- ❌ NOT a simulator!
- ✅ Must be "Any iOS Device" or a physical device

### Step 2: Configure Signing
1. Click **"App"** in left sidebar
2. Select **"App"** under TARGETS
3. Go to **"Signing & Capabilities"** tab
4. Check **"Automatically manage signing"**
5. Select your **Team** (Apple Developer account)

### Step 3: Clean Build
- **Product → Clean Build Folder** (Shift + Cmd + K)

### Step 4: Archive
- **Product → Archive**
- Wait 2-5 minutes
- Organizer window opens automatically

### Step 5: Upload
1. In **Organizer**, click **"Distribute App"**
2. Select **"App Store Connect"**
3. Click **"Next"**
4. Select **"Upload"**
5. Click **"Next"** through all options
6. Click **"Upload"**
7. Wait 5-10 minutes for upload

---

## 📱 After Upload - App Store Connect

### Wait for Processing
- Wait **10-30 minutes** for build to process
- You'll get email when ready

### Complete App Store Listing
1. Go to: https://appstoreconnect.apple.com
2. Sign in with Apple Developer account
3. Click **"My Apps"** → **"Artistcase"**
4. Click **"1.0 Prepare for Submission"**

### Required Fields:
- ✅ **Screenshots** (3+ for each device size)
- ✅ **Description** (see below)
- ✅ **Keywords** (see below)
- ✅ **Support URL** (your website/support page)
- ✅ **Privacy Policy URL** (your website/privacy page)
- ✅ **App Icon** (1024x1024 PNG)
- ✅ **Age Rating** (complete questionnaire)
- ✅ **Build** (select your uploaded build)
- ✅ **Review Information** (your contact info)

### Description:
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

### Keywords:
```
social, video, art, creative, tiktok, instagram, stories, music, sharing, community, artist, creator, livestream, streaming
```

### What's New:
```
Initial release of Artistcase!

• TikTok-style video feed
• Snapchat-style stories
• Live streaming
• Direct messaging
• Music playlists
• And much more!
```

---

## ✅ Final Step: Submit

1. Check all sections have green checkmarks
2. Click **"Submit for Review"** (top right)
3. Review confirmation dialog
4. Click **"Submit"**
5. Status changes to **"Waiting for Review"**

---

## 🎉 Done!

- **Review time**: Usually 24-48 hours
- **You'll get email** when status changes
- **Check App Store Connect** for updates

---

## 🆘 Troubleshooting

**"Signing failed"**
- Make sure Team is selected
- Check Apple Developer account is active

**"Upload failed"**
- Check internet connection
- Make sure signed into App Store Connect in Xcode
- Try again

**"Build not appearing"**
- Wait 10-30 minutes after upload
- Check processing status in App Store Connect
- Make sure bundle ID matches: `com.artistcase.app`

---

**Need help?** Check `SUBMIT_NOW.md` for detailed guide.
