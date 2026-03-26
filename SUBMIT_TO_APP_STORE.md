# Submit to App Store - Complete Guide

## 🎯 Step-by-Step: Connect Account & Submit

---

## Step 1: Connect Apple Developer Account in Xcode

### 1.1 Open Xcode Settings

1. **In Xcode**, click **"Xcode"** in menu bar (top left)
2. **Click "Settings"** (or press `Cmd + ,`)
3. **Click "Accounts" tab** (at top of window)

### 1.2 Add Your Apple ID

1. **Click "+" button** (bottom left of Accounts window)
2. **Select "Apple ID"** from menu
3. **Enter your Apple ID email** (associated with Developer account)
4. **Enter your password**
5. **Click "Sign In"**
6. **Enter 2FA code** if prompted (check your iPhone/iPad)
7. **Click "Next"** or "Continue"

### 1.3 Verify Connection

- Your account should appear in the list
- You should see your name/email and team name
- **Close Settings** window

---

## Step 2: Fix Build Errors (Required Before Submission)

### 2.1 Install CocoaPods

**Open Terminal** and run:

```bash
sudo gem install cocoapods
```

Enter your password. Wait 2-5 minutes.

Then:

```bash
cd ~/artistcase/ios/App
pod install
```

Wait 2-5 minutes for it to finish.

### 2.2 Reopen Xcode

**IMPORTANT:**
1. **Close Xcode completely** (Cmd + Q)
2. **Reopen Xcode**
3. **Open**: `~/artistcase/ios/App/App.xcworkspace`
   - **MUST be `.xcworkspace`**, NOT `.xcodeproj`!

### 2.3 Configure Signing

**In Xcode:**

1. **Click "App"** in left sidebar (blue icon)
2. **Select "App"** under TARGETS (middle column)
3. **Click "Signing & Capabilities" tab**
4. **Check "Automatically manage signing"**
5. **Click "Team" dropdown**
6. **Select your Apple Developer account** (should appear now!)
7. **You should see**: ✅ Green checkmark "Signing certificate: Apple Development"

### 2.4 Clean Build

1. **Product → Clean Build Folder** (Shift + Cmd + K)
2. **Wait** for clean to finish
3. **Try building**: Cmd + B
4. **Should succeed!** ✅

---

## Step 3: Archive the App

### 3.1 Select Device

1. **In Xcode**, look at **top toolbar**
2. **Click device selector** (shows "App" or simulator name)
3. **Select "Any iOS Device"** (NOT a simulator!)

### 3.2 Create Archive

1. **Menu bar**: **Product → Archive**
2. **Wait 2-5 minutes** for build to complete
3. **Xcode Organizer window opens automatically**
   - Shows your archive with timestamp

---

## Step 4: Upload to App Store Connect

### 4.1 Distribute App

1. **In Organizer window** (should be open):
   - You'll see your archive listed
   - **Click "Distribute App"** button (right side)

### 4.2 Choose Distribution Method

1. **Select "App Store Connect"**
2. **Click "Next"**

### 4.3 Choose Distribution Options

1. **Select "Upload"**
2. **Click "Next"**

### 4.4 App Thinning

1. **Leave default**: "All compatible device variants"
2. **Click "Next"**

### 4.5 Review Summary

1. **Review the distribution summary**
2. **Click "Upload"**

### 4.6 Signing

1. **If prompted**, select **"Automatically manage signing"**
2. **Click "Next"**

### 4.7 Upload Progress

1. **Wait 5-10 minutes** for upload to complete
2. **You'll see progress bar**
3. **When done**: ✅ "Upload Successful"

---

## Step 5: Complete App Store Connect Listing

### 5.1 Go to App Store Connect

1. **Open browser**: https://appstoreconnect.apple.com
2. **Sign in** with your Apple Developer account
3. **Click "My Apps"**

### 5.2 Create New App (If First Time)

1. **Click "+" button** (top left)
2. **Select "New App"**
3. **Fill in**:
   - **Platform**: iOS
   - **Name**: Artistcase
   - **Primary Language**: English
   - **Bundle ID**: Select your bundle ID
   - **SKU**: artistcase-001 (or any unique identifier)
4. **Click "Create"**

### 5.3 Complete App Information

**Go through each section:**

#### App Information
- **Category**: Select appropriate (e.g., Social Networking, Entertainment)
- **Privacy Policy URL**: Add your privacy policy link
- **Subtitle**: Brief description

#### Pricing and Availability
- **Price**: Free or Paid
- **Availability**: All countries or specific

#### App Privacy
- **Answer questions** about data collection
- **Add privacy policy** if required

#### Version Information

**1.0 Prepare for Submission:**

- **Screenshots** (Required):
  - iPhone 6.7" Display: 1290 x 2796 pixels (at least 3)
  - iPhone 6.5" Display: 1242 x 2688 pixels
  - iPhone 5.5" Display: 1242 x 2208 pixels
  - iPad Pro: 2048 x 2732 pixels
  
- **Description**: Write compelling app description
- **Keywords**: Add relevant keywords (comma-separated)
- **Support URL**: Your support website
- **Marketing URL**: (Optional) Your marketing site
- **Promotional Text**: (Optional) Special offers
- **What's New**: Version release notes

#### Build Selection
- **Select your uploaded build** (should appear after upload completes)
- **Click "+" next to build version**

#### App Review Information
- **Contact Information**: Your contact details
- **Demo Account**: (If needed) Test account credentials
- **Notes**: Any special instructions for reviewers

#### Version Release
- **Automatic**: Release immediately after approval
- **Manual**: Release manually after approval

### 5.4 Submit for Review

1. **Review all sections** (green checkmarks)
2. **Click "Submit for Review"** (top right)
3. **Confirm submission**
4. **Status changes** to "Waiting for Review"

---

## Step 6: Wait for Review

### Timeline
- **Initial review**: 24-48 hours typically
- **You'll get email** when status changes
- **Check status** in App Store Connect

### Possible Outcomes

#### ✅ Approved
- App goes live on App Store
- Users can download it
- You'll get App Store link

#### ⚠️ Rejected
- Review team provides feedback
- Fix issues and resubmit
- Common issues:
  - Missing privacy policy
  - App crashes
  - Missing required information
  - Guideline violations

---

## ✅ Checklist Before Submission

- [ ] Apple Developer account connected in Xcode
- [ ] CocoaPods installed (`pod install` completed)
- [ ] Xcode reopened with `.xcworkspace`
- [ ] Signing configured (Team selected)
- [ ] Build succeeds (Cmd + B works)
- [ ] Archive created successfully
- [ ] Uploaded to App Store Connect
- [ ] App created in App Store Connect
- [ ] Screenshots added
- [ ] Description and metadata completed
- [ ] Privacy policy added
- [ ] Build selected
- [ ] Submitted for review

---

## 🚨 Important Notes

### Before Uploading
- ✅ **Test thoroughly** in simulator/device
- ✅ **Fix all crashes** and errors
- ✅ **Add app icons** (1024x1024 required)
- ✅ **Prepare screenshots** for all required sizes
- ✅ **Write compelling description**
- ✅ **Add privacy policy** URL

### App Store Requirements
- **App Icon**: 1024x1024 pixels (PNG, no transparency)
- **Screenshots**: At least 3 for each device size
- **Privacy Policy**: Required URL
- **Age Rating**: Complete questionnaire
- **App Description**: At least 10 characters
- **Support URL**: Required

### Common Rejection Reasons
- App crashes on launch
- Missing privacy policy
- Incomplete app information
- Guideline violations
- Missing required permissions descriptions

---

## 🆘 Troubleshooting

### "No accounts available"
- Xcode → Settings → Accounts → Add Apple ID

### "No signing certificate"
- Signing & Capabilities → Select your Team

### "Archive failed"
- Make sure you selected "Any iOS Device" (not simulator)
- Clean build folder first
- Check for build errors

### "Upload failed"
- Check internet connection
- Make sure you're signed into App Store Connect
- Try again

### "Build not appearing in App Store Connect"
- Wait 10-30 minutes after upload
- Check processing status in App Store Connect
- Make sure bundle ID matches

---

## 🎉 After Approval

Once approved:
- **App goes live** on App Store
- **Share App Store link** with users
- **Monitor reviews** and ratings
- **Update app** as needed

**Good luck with your submission!** 🚀
