# Submit to App Store Connect - Step by Step

## 🎯 Complete Submission Guide

---

## Step 1: Prepare Screenshots

### Required Screenshot Sizes

You need screenshots for different device sizes:

#### iPhone Screenshots (Required)
- **iPhone 6.7" Display** (iPhone 14 Pro Max, 15 Pro Max):
  - Size: 1290 x 2796 pixels
  - Need: At least 3 screenshots
  
- **iPhone 6.5" Display** (iPhone 11 Pro Max, XS Max):
  - Size: 1242 x 2688 pixels
  - Need: At least 3 screenshots

- **iPhone 5.5" Display** (iPhone 8 Plus):
  - Size: 1242 x 2208 pixels
  - Need: At least 3 screenshots

#### iPad Screenshots (Optional but Recommended)
- **iPad Pro 12.9"**:
  - Size: 2048 x 2732 pixels
  - Need: At least 3 screenshots

### How to Take Screenshots

#### Option A: Using iOS Simulator

1. **Open Xcode**
2. **Select iPhone 15 Pro Max** (or similar) from device dropdown
3. **Run app** (Click Play ▶️)
4. **Navigate to different screens** in your app:
   - Home feed
   - Upload screen
   - Profile page
   - Messages
   - Stories
5. **Take screenshots**:
   - **Cmd + S** in simulator
   - Or: **File → Save Screen** in simulator menu
6. **Screenshots saved** to Desktop

#### Option B: Using Your iPhone

1. **Run app on your iPhone** (connect via USB, select device in Xcode)
2. **Navigate to different screens**
3. **Take screenshots**: Press **Volume Up + Power** button
4. **Screenshots saved** to Photos app
5. **Transfer to Mac** via AirDrop or iCloud

### Screenshot Tips

- ✅ Show **key features** of your app
- ✅ Use **real content** (not placeholders)
- ✅ Make them **visually appealing**
- ✅ Show **different screens** (home, upload, profile, etc.)
- ✅ Include **your logo/watermark** if desired
- ❌ Don't use **text overlays** (Apple may reject)
- ❌ Don't show **fake UI elements**

---

## Step 2: Sign Into App Store Connect

### 2.1 Open App Store Connect

1. **Open browser**: https://appstoreconnect.apple.com
2. **Click "Sign In"** (top right)
3. **Enter your Apple ID** (same as Developer account)
4. **Enter password**
5. **Enter 2FA code** if prompted
6. **Click "Sign In"**

### 2.2 Navigate to Your App

1. **Click "My Apps"** (top navigation)
2. **Find "Artistcase"** in your apps list
   - If it doesn't exist, create it (see Step 3)

---

## Step 3: Create App (If First Time)

### 3.1 Create New App

1. **Click "+" button** (top left, next to "My Apps")
2. **Select "New App"**
3. **Fill in the form**:
   - **Platform**: iOS
   - **Name**: Artistcase
   - **Primary Language**: English (U.S.)
   - **Bundle ID**: Select your bundle ID from dropdown
     - If not there, you need to create it in Apple Developer portal first
   - **SKU**: artistcase-001 (any unique identifier)
4. **Click "Create"**

### 3.2 App Created

- You'll see your app dashboard
- Status: "Prepare for Submission"

---

## Step 4: Upload Screenshots

### 4.1 Go to App Information

1. **In your app dashboard**, click **"1.0 Prepare for Submission"** (left sidebar)
2. **Scroll down** to **"App Screenshots"** section

### 4.2 Upload iPhone 6.7" Screenshots

1. **Click "iPhone 6.7" Display"** section
2. **Click "+" button** or drag and drop
3. **Select your screenshots** (1290 x 2796 pixels)
4. **Upload at least 3 screenshots**
5. **Drag to reorder** if needed
   - First screenshot is the primary one (shown in App Store)

### 4.3 Upload iPhone 6.5" Screenshots

1. **Click "iPhone 6.5" Display"** section
2. **Upload screenshots** (1242 x 2688 pixels)
3. **At least 3 screenshots**

### 4.4 Upload iPhone 5.5" Screenshots

1. **Click "iPhone 5.5" Display"** section
2. **Upload screenshots** (1242 x 2208 pixels)
3. **At least 3 screenshots**

### 4.5 Upload iPad Screenshots (Optional)

1. **Click "iPad Pro 12.9" Display"** section
2. **Upload screenshots** (2048 x 2732 pixels)
3. **At least 3 screenshots**

---

## Step 5: Complete App Information

### 5.1 App Description

1. **Scroll to "Description"** section
2. **Enter compelling description** (at least 10 characters):
   ```
   Artistcase - Your Creative Social Platform
   
   Share your art, connect with creators, and discover amazing content. 
   Upload videos with filters and music, create stories, and build your 
   creative community.
   
   Features:
   • TikTok-style video feed
   • Snapchat-style stories
   • Direct messaging
   • Music playlists
   • Lyrics posts
   • Profile customization
   ```

### 5.2 Keywords

1. **Scroll to "Keywords"** section
2. **Enter relevant keywords** (comma-separated, max 100 characters):
   ```
   social, video, art, creative, tiktok, instagram, stories, music, 
   sharing, community, artist, creator
   ```

### 5.3 Support URL

1. **Scroll to "Support URL"** section
2. **Enter your support website**:
   - Example: `https://artistcase.com/support`
   - Or: `https://yourwebsite.com/support`
   - **Required field**

### 5.4 Marketing URL (Optional)

1. **Scroll to "Marketing URL"** section
2. **Enter your marketing website** (optional):
   - Example: `https://artistcase.com`

### 5.5 Promotional Text (Optional)

1. **Scroll to "Promotional Text"** section
2. **Enter promotional text** (optional, max 170 characters):
   ```
   Join thousands of creators sharing their art on Artistcase!
   ```

### 5.6 What's New in This Version

1. **Scroll to "What's New in This Version"** section
2. **Enter release notes**:
   ```
   Initial release of Artistcase!
   
   • TikTok-style video feed
   • Snapchat-style stories
   • Direct messaging
   • Music playlists
   • And much more!
   ```

---

## Step 6: App Icon

### 6.1 Upload App Icon

1. **Scroll to "App Icon"** section
2. **Click "Choose File"** or drag and drop
3. **Select your app icon**:
   - Size: **1024 x 1024 pixels**
   - Format: **PNG** (no transparency)
   - No rounded corners (Apple adds them)
4. **Upload**

**Note**: If you don't have an icon yet, you can generate one using the icon generator in `app-icons/generate-icons.html`

---

## Step 7: Privacy Policy

### 7.1 Privacy Policy URL

1. **Scroll to "Privacy Policy URL"** section
2. **Enter your privacy policy URL**:
   - Your app has a privacy page at: `/privacy`
   - You'll need to host this online
   - Example: `https://artistcase.com/privacy`
   - **Required field**

### 7.2 App Privacy Details

1. **Click "App Privacy"** tab (top of page)
2. **Answer questions** about data collection:
   - Does your app collect data? (Yes/No)
   - What types of data? (Location, Contacts, etc.)
   - How is data used?
   - Is data linked to user?
   - Is data used for tracking?
3. **Save** your answers

---

## Step 8: Age Rating

### 8.1 Complete Age Rating Questionnaire

1. **Click "Age Rating"** section
2. **Answer all questions** honestly:
   - Violence
   - Sexual content
   - Profanity
   - Horror
   - Gambling
   - etc.
3. **Rating appears** automatically (e.g., 4+, 12+, 17+)
4. **Click "Save"**

---

## Step 9: Select Build

### 9.1 Wait for Build Processing

1. **After uploading from Xcode**, wait **10-30 minutes**
2. **Build needs to process** in App Store Connect
3. **Check status** in "TestFlight" tab or "App Store" tab

### 9.2 Select Build for Submission

1. **In "1.0 Prepare for Submission"** page
2. **Scroll to "Build"** section
3. **Click "+" button** next to "Build"
4. **Select your uploaded build** from list
5. **Click "Done"**
6. **Build appears** in the build section

---

## Step 10: Review Information

### 10.1 Contact Information

1. **Scroll to "App Review Information"** section
2. **Enter contact details**:
   - **First Name**: Your first name
   - **Last Name**: Your last name
   - **Phone Number**: Your phone
   - **Email**: Your email

### 10.2 Demo Account (If Needed)

1. **If your app requires login**, provide:
   - **Username**: test@example.com
   - **Password**: TestPassword123
   - **Notes**: Any special instructions

### 10.3 Notes

1. **Enter any notes** for reviewers:
   ```
   This is a social media app for sharing creative content.
   No special setup required - app works out of the box.
   ```

---

## Step 11: Version Release

### 11.1 Choose Release Type

1. **Scroll to "Version Release"** section
2. **Choose one**:
   - **Automatically release this version**: App goes live immediately after approval
   - **Manually release this version**: You control when to release
3. **Select your preference**

---

## Step 12: Submit for Review

### 12.1 Review Checklist

Before submitting, make sure:
- ✅ Screenshots uploaded (at least 3 for each device size)
- ✅ Description completed
- ✅ Keywords added
- ✅ Support URL provided
- ✅ App icon uploaded
- ✅ Privacy policy URL added
- ✅ Age rating completed
- ✅ Build selected
- ✅ Review information filled

### 12.2 Submit

1. **Click "Submit for Review"** button (top right, blue button)
2. **Review the confirmation dialog**
3. **Check any final checkboxes** if prompted
4. **Click "Submit"** to confirm
5. **Status changes** to "Waiting for Review"

---

## Step 13: Monitor Submission

### 13.1 Check Status

1. **In App Store Connect**, your app status shows:
   - **"Waiting for Review"**: In queue
   - **"In Review"**: Being reviewed
   - **"Ready for Sale"**: Approved!
   - **"Rejected"**: Needs fixes

### 13.2 Timeline

- **Initial review**: Usually 24-48 hours
- **You'll get email** when status changes
- **Check regularly** in App Store Connect

### 13.3 If Approved

- ✅ **App goes live** on App Store
- ✅ **You'll get App Store link**
- ✅ **Share with users!**

### 13.4 If Rejected

- ⚠️ **Review feedback** provided
- ⚠️ **Fix issues** mentioned
- ⚠️ **Resubmit** after fixes

---

## ✅ Complete Checklist

- [ ] Screenshots taken and prepared
- [ ] Signed into App Store Connect
- [ ] App created (or existing app selected)
- [ ] Screenshots uploaded (all required sizes)
- [ ] Description written
- [ ] Keywords added
- [ ] Support URL provided
- [ ] App icon uploaded
- [ ] Privacy policy URL added
- [ ] Age rating completed
- [ ] Build selected
- [ ] Review information filled
- [ ] Version release option selected
- [ ] Submitted for review
- [ ] Status: "Waiting for Review"

---

## 🆘 Troubleshooting

### "Can't sign in"
- Make sure you're using the correct Apple ID
- Check 2FA code
- Try different browser

### "Build not appearing"
- Wait 10-30 minutes after upload
- Check processing status
- Make sure bundle ID matches

### "Screenshots wrong size"
- Use image editor to resize
- Or take new screenshots in correct simulator size

### "Missing required information"
- Check all sections have green checkmarks
- Fill in all required fields

---

## 🎉 Success!

Once submitted, you'll get an email when Apple reviews your app. Good luck! 🚀
