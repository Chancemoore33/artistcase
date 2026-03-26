# Upload App to App Store Connect - Quick Steps

## ✅ You're Signed In - Now Upload!

---

## Step 1: Fix Build Errors (If Not Done)

### 1.1 Install CocoaPods (Terminal)

```bash
sudo gem install cocoapods
cd ~/artistcase/ios/App
pod install
```

### 1.2 Configure Signing (Xcode)

1. **Open Xcode** → Open `App.xcworkspace`
2. **Click "App"** in left sidebar
3. **Select "App"** under TARGETS
4. **Signing & Capabilities** tab
5. **Check "Automatically manage signing"**
6. **Select your Team**

### 1.3 Clean Build

- **Product → Clean Build Folder** (Shift + Cmd + K)
- **Build**: Cmd + B (should succeed)

---

## Step 2: Archive the App

### 2.1 Select Device

1. **In Xcode**, top toolbar
2. **Click device selector** (shows "App" or simulator)
3. **Select "Any iOS Device"** (NOT a simulator!)

### 2.2 Create Archive

1. **Menu**: **Product → Archive**
2. **Wait 2-5 minutes** for build
3. **Organizer window opens** automatically

---

## Step 3: Upload to App Store Connect

### 3.1 Distribute App

1. **In Organizer window** (should be open):
   - You'll see your archive with timestamp
   - **Click "Distribute App"** button (right side)

### 3.2 Choose Distribution Method

1. **Select "App Store Connect"**
2. **Click "Next"**

### 3.3 Choose Distribution Options

1. **Select "Upload"**
2. **Click "Next"**

### 3.4 App Thinning

1. **Leave default**: "All compatible device variants"
2. **Click "Next"**

### 3.5 Review Summary

1. **Review the distribution summary**
2. **Click "Upload"**

### 3.6 Signing

1. **If prompted**, select **"Automatically manage signing"**
2. **Click "Next"**

### 3.7 Upload Progress

1. **Wait 5-10 minutes** for upload
2. **You'll see progress bar**
3. **When done**: ✅ "Upload Successful"

---

## Step 4: Wait for Processing

### 4.1 Build Processing

1. **After upload**, build needs to process
2. **Wait 10-30 minutes**
3. **Check App Store Connect**:
   - Go to: https://appstoreconnect.apple.com
   - My Apps → Artistcase
   - TestFlight tab or App Store tab
   - Look for your build (processing/ready)

---

## Step 5: Complete App Listing

### 5.1 Go to App Store Connect

1. **Open**: https://appstoreconnect.apple.com
2. **My Apps** → **Artistcase**
3. **Click "1.0 Prepare for Submission"**

### 5.2 Upload Screenshots

1. **Scroll to "App Screenshots"**
2. **Upload screenshots** for each device size:
   - iPhone 6.7": 1290 x 2796 pixels (at least 3)
   - iPhone 6.5": 1242 x 2688 pixels (at least 3)
   - iPhone 5.5": 1242 x 2208 pixels (at least 3)

**How to take screenshots:**
- Run app in iOS Simulator
- Navigate to different screens
- Press **Cmd + S** to screenshot
- Screenshots save to Desktop

### 5.3 Complete App Information

**Fill in all required fields:**

- **Description**: Write compelling description
- **Keywords**: Add relevant keywords (comma-separated)
- **Support URL**: Your support website (required)
- **Marketing URL**: (Optional)
- **Promotional Text**: (Optional)
- **What's New**: Version release notes

### 5.4 Upload App Icon

1. **Scroll to "App Icon"**
2. **Upload**: 1024 x 1024 pixels PNG
3. **No transparency**, no rounded corners

### 5.5 Privacy Policy

1. **Privacy Policy URL**: Add your privacy policy link
   - Your app has `/privacy` page
   - Host it online and add URL here

### 5.6 Age Rating

1. **Click "Age Rating"** section
2. **Answer questions** honestly
3. **Save**

### 5.7 Select Build

1. **Wait for build to finish processing** (10-30 min)
2. **In "Build" section**, click **"+"**
3. **Select your uploaded build**
4. **Click "Done"**

### 5.8 Review Information

1. **Fill in contact information**
2. **Add demo account** if needed
3. **Add notes** for reviewers

### 5.9 Version Release

1. **Choose**: Automatic or Manual release
2. **Save**

---

## Step 6: Submit for Review

### 6.1 Review Checklist

Make sure:
- ✅ Screenshots uploaded
- ✅ Description completed
- ✅ Keywords added
- ✅ Support URL provided
- ✅ App icon uploaded
- ✅ Privacy policy URL added
- ✅ Age rating completed
- ✅ Build selected
- ✅ All sections have green checkmarks

### 6.2 Submit

1. **Click "Submit for Review"** (top right, blue button)
2. **Review confirmation**
3. **Click "Submit"**
4. **Status**: "Waiting for Review"

---

## ✅ Quick Checklist

- [ ] Build errors fixed (CocoaPods, signing)
- [ ] App builds successfully
- [ ] Selected "Any iOS Device"
- [ ] Product → Archive
- [ ] Distribute App → App Store Connect
- [ ] Upload completed
- [ ] Build processing (wait 10-30 min)
- [ ] Screenshots uploaded
- [ ] App information completed
- [ ] Build selected
- [ ] Submitted for review

---

## 🆘 Troubleshooting

### "Archive failed"
- Make sure you selected "Any iOS Device" (not simulator)
- Clean build folder first
- Fix any build errors

### "Upload failed"
- Check internet connection
- Make sure you're signed into App Store Connect
- Try again

### "Build not appearing"
- Wait 10-30 minutes after upload
- Check processing status
- Make sure bundle ID matches

---

## 🎉 Success!

Once uploaded and submitted, you'll get an email when Apple reviews your app!

**Good luck!** 🚀
