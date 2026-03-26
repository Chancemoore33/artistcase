# App Store & Google Play Submission Guide

## ✅ You Have:
- ✅ Apple Developer Account
- ✅ Google Developer Account
- ✅ Native app configured (iOS & Android)

## 📱 iOS App Store Submission

### Step 1: Prepare in Xcode

1. **Open the project:**
   ```bash
   npm run cap:open:ios
   ```

2. **Configure Signing:**
   - Select your project in Xcode
   - Go to "Signing & Capabilities"
   - Select your Team (Apple Developer account)
   - Enable "Automatically manage signing"
   - Bundle Identifier: `com.artistcase.app`

3. **Add App Icons:**
   - Go to `Assets.xcassets` → `AppIcon`
   - Add all required sizes:
     - **1024x1024** (App Store - REQUIRED)
     - 180x180 (iPhone)
     - 120x120 (iPhone)
     - 167x167 (iPad Pro)
     - 152x152 (iPad)

4. **Set Deployment Target:**
   - Minimum: iOS 13.0 (recommended)

### Step 2: Build for App Store

1. **Select "Any iOS Device" or "Generic iOS Device"**
2. **Product → Archive**
3. **Wait for archive to complete**
4. **Click "Distribute App"**
5. **Select "App Store Connect"**
6. **Follow the wizard to upload**

### Step 3: App Store Connect Setup

1. **Go to:** https://appstoreconnect.apple.com
2. **Create New App:**
   - Name: Artistcase
   - Primary Language: English
   - Bundle ID: com.artistcase.app
   - SKU: artistcase-001

3. **App Information:**
   - Category: Social Networking
   - Age Rating: 13+ (you have age policy!)
   - Privacy Policy URL: https://yourdomain.com/privacy
   - Support URL: https://yourdomain.com/support

4. **Pricing & Availability:**
   - Free (or set price)
   - Available in all countries (or select)

5. **App Store Listing:**
   - App Name: Artistcase
   - Subtitle: Create, Share, Connect
   - Description: (write compelling description)
   - Keywords: social, art, video, music, creative
   - Screenshots (required):
     - iPhone 6.7" (1290 x 2796)
     - iPhone 6.5" (1242 x 2688)
     - iPhone 5.5" (1242 x 2208)
     - iPad Pro 12.9" (2048 x 2732)
   - App Preview Video (optional but recommended)

6. **Version Information:**
   - Version: 1.0.0
   - Copyright: © 2025 Your Company
   - What's New: Initial release

7. **Submit for Review:**
   - Answer export compliance questions
   - Submit for review
   - Wait 1-7 days for approval

---

## 🤖 Google Play Store Submission

### Step 1: Prepare in Android Studio

1. **Open the project:**
   ```bash
   npm run cap:open:android
   ```

2. **Configure App:**
   - Open `android/app/build.gradle`
   - Set `versionCode` and `versionName`
   - Set `applicationId` to `com.artistcase.app`
   - Set `minSdkVersion` to 22 (Android 5.1)

3. **Create Signing Key:**
   - Build → Generate Signed Bundle / APK
   - Create new keystore
   - Save keystore file securely (you'll need it for updates!)
   - Set alias and passwords

4. **Add App Icons:**
   - Go to `android/app/src/main/res`
   - Add icons to:
     - `mipmap-mdpi` (48x48)
     - `mipmap-hdpi` (72x72)
     - `mipmap-xhdpi` (96x96)
     - `mipmap-xxhdpi` (144x144)
     - `mipmap-xxxhdpi` (192x192)

### Step 2: Build Release Bundle

1. **Build → Generate Signed Bundle / APK**
2. **Select "Android App Bundle"**
3. **Select your keystore**
4. **Build the bundle**
5. **Location:** `android/app/release/app-release.aab`

### Step 3: Google Play Console Setup

1. **Go to:** https://play.google.com/console
2. **Create App:**
   - App name: Artistcase
   - Default language: English
   - App or game: App
   - Free or paid: Free
   - Declarations: Complete all required

3. **Store Listing:**
   - Short description (80 chars)
   - Full description (4000 chars)
   - App icon: 512x512 (required)
   - Feature graphic: 1024x500
   - Screenshots:
     - Phone: 16:9 or 9:16 (min 320px, max 3840px)
     - Tablet: 16:9 or 9:16
   - Video: YouTube link (optional)

4. **Content Rating:**
   - Complete questionnaire
   - Age rating will be determined

5. **Privacy Policy:**
   - URL: https://yourdomain.com/privacy
   - Required for apps with user data

6. **App Access:**
   - All or some features restricted?
   - Complete declaration

7. **Data Safety:**
   - Declare what data you collect
   - How data is used
   - Data sharing practices

8. **Target Audience:**
   - Age groups
   - Content guidelines

9. **Upload Release:**
   - Production → Create new release
   - Upload AAB file
   - Release name: 1.0.0
   - Release notes

10. **Review and Rollout:**
    - Review all sections
    - Submit for review
    - Wait 1-7 days for approval

---

## 📋 Checklist for Both Stores

### Before Submission:

- [ ] App icons (all sizes)
- [ ] Splash screen configured
- [ ] App name and description ready
- [ ] Screenshots (various device sizes)
- [ ] Privacy Policy URL (you have this!)
- [ ] Age Policy URL (you have this!)
- [ ] Support email/URL
- [ ] Terms of Service URL
- [ ] App tested on real devices
- [ ] No crashes or critical bugs
- [ ] All features working
- [ ] Permissions properly requested

### iOS Specific:

- [ ] Apple Developer account active
- [ ] App Store Connect account set up
- [ ] Bundle ID registered
- [ ] Code signing configured
- [ ] Archive built successfully
- [ ] TestFlight beta testing (optional but recommended)

### Android Specific:

- [ ] Google Play Developer account active
- [ ] Keystore created and secured
- [ ] Package name registered
- [ ] AAB file generated
- [ ] Data safety form completed
- [ ] Content rating completed

---

## 🚀 Quick Commands

```bash
# Build and sync both platforms
npm run cap:sync

# Open iOS in Xcode
npm run cap:open:ios

# Open Android in Android Studio
npm run cap:open:android

# Build web app
npm run build
```

---

## 📞 Support

If you need help:
- **iOS:** https://developer.apple.com/support
- **Android:** https://support.google.com/googleplay/android-developer

Good luck with your app submission! 🎉
